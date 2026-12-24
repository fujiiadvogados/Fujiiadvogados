/**
 * Cliente do chat do site com a central de atendimento do CRM (ADR-0020 no repositório do CRM).
 *
 * - O CRM devolve um token na primeira mensagem; ele fica no localStorage deste navegador e identifica a conversa.
 * - Só o visitante que tem o token lê a conversa. Nada de dados sensíveis deve ser enviado por aqui.
 */
import { CRM_WEBCHAT_URL } from "@/lib/site";

export const WEBCHAT_TOKEN_KEY = "fujii-webchat-token";

export type LiveMessage = {
  seq: number;
  from: "visitor" | "team" | "assistant";
  text: string;
  at: string;
  /**
   * Arquivo da mensagem. Do visitante: só nome e tamanho. Da equipe (ADR-0036 do CRM): vem com `id`, para baixar
   * com o token da conversa.
   */
  file?: { id?: string; name: string; size: number };
};

/** Tipos aceitos no envio de arquivo (o CRM confere de novo pelos bytes do arquivo, ADR-0034 do CRM). */
export const ATTACH_ACCEPT =
  ".pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,.docx,application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export type WebchatStatus = {
  enabled: boolean;
  /** Tamanho máximo do arquivo; null = o CRM não aceita arquivo (sem clipe). */
  attachmentsMaxBytes: number | null;
};

export class WebchatError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

type FetchLike = typeof fetch;

async function call<T>(
  path: string,
  init: RequestInit,
  fetchImpl: FetchLike,
  baseUrl: string,
): Promise<T> {
  let res: Response;
  try {
    res = await fetchImpl(`${baseUrl}${path}`, { ...init, credentials: "omit", mode: "cors" });
  } catch {
    throw new WebchatError(0, "network", "Não foi possível conectar à central de atendimento.");
  }
  const body = (await res.json().catch(() => null)) as
    (T & { error?: { code?: string; message?: string } }) | null;
  if (!res.ok) {
    throw new WebchatError(
      res.status,
      body?.error?.code ?? "error",
      body?.error?.message ?? "A central de atendimento não respondeu.",
    );
  }
  return body as T;
}

export function createWebchatClient(fetchImpl: FetchLike = fetch, baseUrl = CRM_WEBCHAT_URL) {
  const auth = (token?: string | null): Record<string, string> =>
    token ? { Authorization: `Bearer ${token}` } : {};

  /**
   * A equipe pode apagar a conversa no CRM; o token salvo neste navegador deixa de valer (401, recusado antes de
   * gravar). Nesse caso reenvia uma única vez sem o token: a mensagem abre uma conversa nova e volta com token novo.
   */
  const withFreshConversation = async <T>(
    token: string | null | undefined,
    post: (token?: string | null) => Promise<T>,
  ): Promise<T> => {
    try {
      return await post(token);
    } catch (err) {
      if (token && err instanceof WebchatError && err.status === 401) return post(null);
      throw err;
    }
  };

  return {
    /** O CRM está com o chat do site ligado e aceita arquivos? Qualquer falha conta como desligado. */
    async status(): Promise<WebchatStatus> {
      try {
        const r = await call<{ enabled?: boolean; attachments?: { maxBytes?: unknown } }>(
          "/status",
          { method: "GET" },
          fetchImpl,
          baseUrl,
        );
        const max = r.attachments?.maxBytes;
        const enabled = r.enabled === true;
        return {
          enabled,
          attachmentsMaxBytes: enabled && typeof max === "number" && max > 0 ? max : null,
        };
      } catch {
        return { enabled: false, attachmentsMaxBytes: null };
      }
    },

    /** O CRM está com o chat do site ligado? Qualquer falha conta como desligado. */
    async isEnabled(): Promise<boolean> {
      return (await this.status()).enabled;
    },

    /**
     * Envia um arquivo (PDF, foto ou .docx) para a conversa. Sem token, abre a conversa e devolve o token novo.
     * O corpo é o próprio arquivo; o nome vai no cabeçalho X-File-Name (codificado).
     */
    upload(input: { file: Blob; name: string; token?: string | null }) {
      return withFreshConversation(input.token, (current) =>
        call<{ token?: string; assistant?: "crm"; messages: LiveMessage[] }>(
          "/attachment",
          {
            method: "POST",
            headers: {
              "Content-Type": input.file.type || "application/octet-stream",
              "X-File-Name": encodeURIComponent(input.name.slice(0, 150)),
              ...auth(current),
            },
            body: input.file,
          },
          fetchImpl,
          baseUrl,
        ),
      );
    },

    /** Envia uma mensagem. Sem token, é a primeira e devolve o token novo (sem pergunta de consentimento). */
    send(input: { text: string; name?: string; consent?: boolean; token?: string | null }) {
      const { token, ...body } = input;
      // assistant: "crm" = a IA do CRM atende esta conversa (roteiro central, ADR-0021); o site não chama a IA dele.
      return withFreshConversation(token, (current) =>
        call<{ token?: string; assistant?: "crm"; messages: LiveMessage[] }>(
          "/message",
          {
            method: "POST",
            headers: { "Content-Type": "application/json", ...auth(current) },
            body: JSON.stringify(body),
          },
          fetchImpl,
          baseUrl,
        ),
      );
    },

    /** Baixa um arquivo que a equipe enviou nesta conversa (só com o token dela). */
    async download(token: string, id: string): Promise<Blob> {
      let res: Response;
      try {
        res = await fetchImpl(`${baseUrl}/attachments/${encodeURIComponent(id)}`, {
          method: "GET",
          headers: auth(token),
          credentials: "omit",
          mode: "cors",
        });
      } catch {
        throw new WebchatError(0, "network", "Não foi possível conectar à central de atendimento.");
      }
      if (!res.ok)
        throw new WebchatError(res.status, "download_failed", "Não foi possível baixar o arquivo.");
      return res.blob();
    },

    /** Mensagens depois de `after` (seq da última recebida). */
    list(token: string, after = 0) {
      return call<{ status: "open" | "closed"; messages: LiveMessage[] }>(
        `/messages?after=${after}`,
        { method: "GET", headers: auth(token) },
        fetchImpl,
        baseUrl,
      );
    },
  };
}

export function loadToken(): string | null {
  try {
    return window.localStorage.getItem(WEBCHAT_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(WEBCHAT_TOKEN_KEY, token);
    else window.localStorage.removeItem(WEBCHAT_TOKEN_KEY);
  } catch {
    /* navegador sem localStorage: a conversa vale só enquanto a página estiver aberta */
  }
}
