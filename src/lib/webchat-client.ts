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

  return {
    /** O CRM está com o chat do site ligado? Qualquer falha conta como desligado. */
    async isEnabled(): Promise<boolean> {
      try {
        const r = await call<{ enabled?: boolean }>(
          "/status",
          { method: "GET" },
          fetchImpl,
          baseUrl,
        );
        return r.enabled === true;
      } catch {
        return false;
      }
    },

    /** Envia uma mensagem. Sem token, é a primeira e devolve o token novo (sem pergunta de consentimento). */
    send(input: { text: string; name?: string; consent?: boolean; token?: string | null }) {
      const { token, ...body } = input;
      // assistant: "crm" = a IA do CRM atende esta conversa (roteiro central, ADR-0021); o site não chama a IA dele.
      return call<{ token?: string; assistant?: "crm"; messages: LiveMessage[] }>(
        "/message",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", ...auth(token) },
          body: JSON.stringify(body),
        },
        fetchImpl,
        baseUrl,
      );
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
