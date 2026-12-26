/*
 * Comentários do blog no servidor.
 *
 * Nada aparece no site sem aprovação: o comentário é gravado como pendente e o escritório recebe
 * um e-mail com um link próprio daquele comentário para publicar, retirar ou excluir.
 * O código do link vai depois do "#" (não chega a logs de acesso) e o banco guarda só o hash dele.
 *
 * Sem banco ou sem e-mail configurado o recurso fica desligado e a página não mostra a seção.
 * Nenhum dado pessoal vai para o log. Limites por IP em memória da instância (melhor esforço).
 */
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";
import {
  COMMENT_KINDS,
  kindLabel,
  validateComment,
  type CommentValues,
  type ModerationComment,
} from "@/lib/comments";
import { getCommentStore, type CommentStore } from "@/lib/comments-store.server";
import {
  buildMime,
  cleanLine,
  cleanText,
  loadConfig,
  smtpSend,
  type ContactConfig,
} from "@/lib/contact.server";
import { articles, showDrafts, visibleArticles } from "@/lib/content";
import { clientIp, createRateLimiter, ipKey } from "@/lib/rate-limit.server";
import { SITE_URL } from "@/lib/site";

const MAX_BODY_BYTES = 16384;
const MIN_FILL_MS = 3000;
const limiter = createRateLimiter(60 * 60 * 1000);
const MAX_PER_IP = 5;
const MAX_GLOBAL = 40;
const MAX_MODERATION_PER_IP = 200;

const kinds = COMMENT_KINDS.map((k) => k.value) as [
  CommentValues["kind"],
  ...CommentValues["kind"][],
];

const createSchema = z.object({
  article: z.string().max(200),
  name: z.string(),
  email: z.string(),
  kind: z.enum(kinds),
  message: z.string(),
  consent: z.boolean(),
  website: z.string().default(""),
  elapsed_ms: z.number().int(),
  request_id: z.string().regex(/^[A-Za-z0-9-]{16,64}$/),
});

const moderateSchema = z.object({
  id: z.uuid(),
  token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  action: z.enum(["ver", "publicar", "retirar", "excluir"]),
});

export type CommentDeps = {
  store?: CommentStore | null;
  config?: ContactConfig | null;
  send?: (cfg: ContactConfig, message: string) => Promise<void>;
};

const resolve = (deps: CommentDeps) => ({
  store: deps.store === undefined ? getCommentStore() : deps.store,
  config: deps.config === undefined ? loadConfig() : deps.config,
  send: deps.send ?? smtpSend,
});

function json(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
      ...headers,
    },
  });
}

const fail = (status: number, code: string, message: string, extra: object = {}) =>
  json(status, { ok: false, code, message, ...extra });

const unavailable = () =>
  fail(
    503,
    "unavailable",
    "Os comentários estão indisponíveis agora. Tente novamente em instantes.",
  );

const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

const isPublicArticle = (slug: string) =>
  visibleArticles(showDrafts(), undefined, true).some((a) => a.slug === slug);

const articleTitle = (slug: string) => articles.find((a) => a.slug === slug)?.title ?? slug;

/** Tabela ainda não criada: tratado como recurso desligado. */
const isMissingTable = (e: unknown) => (e as { code?: unknown } | null)?.code === "42P01";

function logFailure(stage: string, e: unknown) {
  const code = (e as { code?: unknown } | null)?.code;
  console.error(`comentarios: falha etapa=${stage} codigo=${String(code ?? "desconhecido")}`);
}

/** Lê um POST em JSON do próprio site; devolve a resposta de erro quando não serve. */
async function readJson(request: Request): Promise<{ body: unknown } | { error: Response }> {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin && origin !== SITE_URL) {
    return { error: fail(403, "forbidden_origin", "Origem não autorizada.") };
  }
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return { error: fail(415, "unsupported_media_type", "Formato de envio inválido.") };
  }
  const raw = await request.text().catch(() => "");
  if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
    return { error: fail(413, "too_large", "O texto excede o tamanho permitido.") };
  }
  try {
    return { body: JSON.parse(raw) as unknown };
  } catch {
    return { error: fail(400, "bad_request", "Não foi possível ler os dados enviados.") };
  }
}

/** GET /api/comentarios?artigo=<slug>: só os aprovados. */
export async function handleListComments(
  request: Request,
  deps: CommentDeps = {},
): Promise<Response> {
  const slug = new URL(request.url).searchParams.get("artigo") ?? "";
  if (!isPublicArticle(slug)) return fail(404, "not_found", "Artigo não encontrado.");
  const { store, config } = resolve(deps);
  if (!store || !config) return json(200, { enabled: false, comments: [] });
  try {
    const comments = await store.listPublished(slug);
    // Um minuto no cache da Vercel: poupa o banco e mantém rápida a retirada de um comentário.
    return json(
      200,
      { enabled: true, comments },
      { "Cache-Control": "public, max-age=0, s-maxage=60" },
    );
  } catch (e) {
    logFailure("listar", e);
    if (isMissingTable(e)) return json(200, { enabled: false, comments: [] });
    return unavailable();
  }
}

export function buildCommentEmail(
  comment: CommentValues & { id: string; articleSlug: string },
  token: string,
  cfg: ContactConfig,
  now = new Date(),
): string {
  const kind = kindLabel(comment.kind);
  const title = articleTitle(comment.articleSlug);
  return buildMime(
    cfg,
    {
      subject: `Blog: novo comentário para aprovar (${kind})`,
      replyTo: { name: comment.name, email: comment.email },
      text: [
        "Um leitor enviou um comentário no blog. Ele só aparece no site se você publicar.",
        "",
        `Artigo: ${title}`,
        `Tipo: ${kind}`,
        `Nome: ${comment.name}`,
        `E-mail (não aparece no site): ${comment.email}`,
        "",
        "Comentário:",
        comment.message,
        "",
        "Para publicar ou excluir, abra:",
        `${SITE_URL}/blog/moderar#${comment.id}.${token}`,
        "",
        "Guarde este e-mail: o mesmo link serve para retirar o comentário do site depois.",
        "Não encaminhe o link: quem o tiver pode publicar ou excluir este comentário.",
      ].join("\n"),
    },
    now,
  );
}

/** POST /api/comentarios: grava como pendente e avisa o escritório. */
export async function handleCreateComment(
  request: Request,
  deps: CommentDeps = {},
): Promise<Response> {
  const { store, config, send } = resolve(deps);
  if (!store || !config) return unavailable();

  const read = await readJson(request);
  if ("error" in read) return read.error;
  const parsed = createSchema.safeParse(read.body);
  if (!parsed.success) {
    return fail(400, "bad_request", "Não foi possível ler os dados enviados.");
  }
  const input = parsed.data;

  const received = () => json(200, { ok: true, code: "received" });
  // Campo invisível para pessoas: robôs que o preenchem recebem resposta neutra.
  if (input.website.trim() !== "") return received();
  if (input.elapsed_ms < MIN_FILL_MS) {
    return fail(422, "too_fast", "Aguarde alguns segundos e envie novamente.");
  }
  if (!isPublicArticle(input.article)) return fail(404, "not_found", "Artigo não encontrado.");

  const values: CommentValues = {
    name: cleanLine(input.name),
    email: cleanLine(input.email),
    kind: input.kind,
    message: cleanText(input.message),
    consent: input.consent,
  };
  const fields = validateComment(values);
  if (Object.keys(fields).length > 0) {
    return fail(422, "invalid", "Revise os campos indicados.", { fields });
  }

  const retry = limiter.hit([
    [ipKey("comentario", clientIp(request)), MAX_PER_IP],
    ["comentario:global", MAX_GLOBAL],
  ]);
  if (retry !== null) {
    return json(
      429,
      {
        ok: false,
        code: "rate_limited",
        message: "Muitos envios em pouco tempo. Tente novamente mais tarde.",
      },
      { "Retry-After": String(retry) },
    );
  }

  const id = randomUUID();
  const token = randomBytes(32).toString("base64url");
  const moderationHash = tokenHash(token);
  try {
    const isNew = await store.insert({
      id,
      articleSlug: input.article,
      kind: values.kind,
      name: values.name,
      email: values.email,
      message: values.message,
      requestId: input.request_id,
      moderationHash,
    });
    if (!isNew) return received();
  } catch (e) {
    logFailure("gravar", e);
    return unavailable();
  }

  try {
    await send(
      config,
      buildCommentEmail({ ...values, id, articleSlug: input.article }, token, config),
    );
  } catch (e) {
    logFailure("avisar", e);
    // Sem o e-mail ninguém conseguiria aprovar: desfaz para o leitor poder tentar de novo.
    await store.remove(id, moderationHash).catch((err: unknown) => logFailure("desfazer", err));
    return unavailable();
  }
  return received();
}

/** POST /api/comentarios-moderar: só com o código que foi no e-mail do escritório. */
export async function handleModerateComment(
  request: Request,
  deps: CommentDeps = {},
): Promise<Response> {
  const { store } = resolve(deps);
  if (!store) return unavailable();
  const read = await readJson(request);
  if ("error" in read) return read.error;
  const notFound = () => fail(404, "not_found", "Link inválido ou comentário já excluído.");
  const parsed = moderateSchema.safeParse(read.body);
  if (!parsed.success) return notFound();
  if (limiter.hit([[ipKey("moderar", clientIp(request)), MAX_MODERATION_PER_IP]]) !== null) {
    return fail(429, "rate_limited", "Muitas tentativas. Tente novamente mais tarde.");
  }

  const { id, token, action } = parsed.data;
  const hash = tokenHash(token);
  try {
    const found = await store.find(id, hash);
    if (!found) return notFound();
    if (action === "excluir") {
      await store.remove(id, hash);
      return json(200, { ok: true, comment: null });
    }
    if (action !== "ver") {
      found.status = action === "publicar" ? "published" : "pending";
      await store.setStatus(id, hash, found.status);
    }
    const comment: ModerationComment = { ...found, articleTitle: articleTitle(found.articleSlug) };
    return json(200, { ok: true, comment });
  } catch (e) {
    logFailure("moderar", e);
    return unavailable();
  }
}

/** Só para testes. */
export const __resetCommentLimits = () => limiter.reset();
