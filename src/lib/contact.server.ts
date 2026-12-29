/*
 * Envio do formulário de contato no servidor (Vercel / Node), substituindo o
 * public/api/contato.php, que a Vercel não executa (servia o código como arquivo).
 *
 * Mesmas regras do PHP: validação, honeypot, tempo mínimo de preenchimento,
 * antiduplicidade, limite por IP e global, e envio por SMTP autenticado com TLS.
 *
 * Credenciais vêm SOMENTE de variáveis de ambiente do projeto na Vercel:
 *   CONTACT_SMTP_HOST, CONTACT_SMTP_PORT (465 ou 587), CONTACT_SMTP_SECURE (ssl|starttls),
 *   CONTACT_SMTP_USER, CONTACT_SMTP_PASS, CONTACT_TO_EMAIL,
 *   CONTACT_FROM_EMAIL (opcional, padrão = usuário), CONTACT_FROM_NAME (opcional),
 *   CONTACT_ALLOWED_ORIGINS (opcional, separadas por vírgula).
 *
 * Nenhum dado pessoal ou conteúdo de mensagem é gravado em log.
 * Limites e antiduplicidade ficam em memória da instância (melhor esforço:
 * a Vercel pode ter várias instâncias e reiniciá-las).
 */
import { createHash, randomBytes } from "node:crypto";
import net from "node:net";
import tls from "node:tls";
import { AREAS } from "@/lib/areas";
import { CLIENT_PROFILES, URGENCIES, validateContact, type ContactValues } from "@/lib/contact";
import { getGuidance } from "@/lib/guidance";

const MAX_BODY_BYTES = 16384;
const MIN_FILL_MS = 3000;
const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const SMTP_TIMEOUT_MS = 15000;

export type ContactConfig = {
  host: string;
  port: number;
  secure: "ssl" | "starttls";
  user: string;
  pass: string;
  from: string;
  fromName: string;
  to: string;
  allowedOrigins: string[];
  maxPerIpPerHour: number;
  maxGlobalPerHour: number;
};

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

export function loadConfig(
  env: Record<string, string | undefined> = process.env,
): ContactConfig | null {
  const get = (k: string) => (env[k] ?? "").trim();
  const host = get("CONTACT_SMTP_HOST");
  const user = get("CONTACT_SMTP_USER");
  // Remove espaços e quebras de linha coladas sem querer nas pontas da senha.
  const pass = (env["CONTACT_SMTP_PASS"] ?? "").trim();
  const to = get("CONTACT_TO_EMAIL");
  if (!host || !user || !pass || !EMAIL_RE.test(to)) return null;
  const secureRaw = get("CONTACT_SMTP_SECURE").toLowerCase();
  const port = Number(get("CONTACT_SMTP_PORT") || (secureRaw === "starttls" ? 587 : 465));
  const secure = secureRaw === "starttls" || (!secureRaw && port === 587) ? "starttls" : "ssl";
  const from = get("CONTACT_FROM_EMAIL") || user;
  if (!EMAIL_RE.test(from) || !Number.isInteger(port) || port <= 0) return null;
  return {
    host,
    port,
    secure,
    user,
    pass,
    from,
    fromName: get("CONTACT_FROM_NAME") || "Site Fujii Advocacia",
    to,
    allowedOrigins: get("CONTACT_ALLOWED_ORIGINS")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    maxPerIpPerHour: 5,
    maxGlobalPerHour: 40,
  };
}

// ---------------------------------------------------------------------------
// Limpeza e validação

/** Remove controles (inclui CR/LF: evita injeção de cabeçalhos) e normaliza espaços. */
export function cleanLine(value: unknown): string {
  if (typeof value !== "string") return "";
  return (
    value
      // eslint-disable-next-line no-control-regex
      .replace(/[\x00-\x1F\x7F]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
}

export function cleanText(value: unknown): string {
  if (typeof value !== "string") return "";
  return (
    value
      .replace(/\r\n?/g, "\n")
      // eslint-disable-next-line no-control-regex
      .replace(/[\x00-\x08\x0B-\x1F\x7F]+/g, "")
      .trim()
  );
}

// ---------------------------------------------------------------------------
// Estado em memória (antiduplicidade e limites)

const sentMarkers = new Map<string, number>();
const inProgress = new Set<string>();
const rateBuckets = new Map<string, number[]>();

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function prune(now: number) {
  for (const [k, t] of sentMarkers) if (t < now - DUPLICATE_WINDOW_MS) sentMarkers.delete(k);
  for (const [k, list] of rateBuckets) {
    const kept = list.filter((t) => t > now - RATE_WINDOW_MS);
    if (kept.length) rateBuckets.set(k, kept);
    else rateBuckets.delete(k);
  }
}

function rateCheck(keys: Array<[string, number]>, now: number, record: boolean): number | null {
  let retryAfter: number | null = null;
  for (const [key, max] of keys) {
    const list = (rateBuckets.get(key) ?? []).filter((t) => t > now - RATE_WINDOW_MS);
    if (list.length >= max) {
      retryAfter = Math.max(retryAfter ?? 0, Math.ceil((list[0]! + RATE_WINDOW_MS - now) / 1000));
    }
    rateBuckets.set(key, list);
  }
  if (record && retryAfter === null) {
    for (const [key] of keys) rateBuckets.get(key)!.push(now);
  }
  return retryAfter;
}

/** Só para testes. */
export function __resetContactState() {
  sentMarkers.clear();
  inProgress.clear();
  rateBuckets.clear();
}

// ---------------------------------------------------------------------------
// Mensagem e SMTP

const mimeHeader = (v: string) => `=?UTF-8?B?${Buffer.from(v, "utf8").toString("base64")}?=`;

export function buildMessage(data: ContactValues, cfg: ContactConfig, now = new Date()): string {
  const area = AREAS.find((a) => a.slug === data.area)?.title ?? data.area;
  const urgency = URGENCIES.find((u) => u.value === data.urgency)?.label ?? URGENCIES[0].label;
  const profile = CLIENT_PROFILES.find((p) => p.value === data.profile)?.label;
  const situation = getGuidance(data.page?.match(/^\/orientacao\/([^/]+)$/)?.[1] ?? "")?.situation;
  const when = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Cuiaba",
    dateStyle: "short",
    timeStyle: "short",
  }).format(now);
  const body = [
    "Nova mensagem enviada pelo formulário de contato do site.",
    "",
    `Nome: ${data.name}`,
    `E-mail: ${data.email}`,
    `Telefone/WhatsApp: ${data.phone}`,
    `Área de interesse: ${area}`,
    `Perfil: ${profile ?? "Não informado"}`,
    `Urgência: ${urgency}`,
    ...(situation ? [`Situação da página: ${situation}`] : []),
    ...(data.page ? [`Página de origem: ${data.page}`] : []),
    "",
    "Mensagem:",
    data.message,
    "",
    "—",
    `Recebido em ${when} (horário de Cuiabá).`,
    'Use "Responder" para escrever diretamente ao e-mail informado pelo visitante.',
  ].join("\n");
  return buildMime(
    cfg,
    {
      subject: `Contato pelo site — ${area}${profile ? ` (${profile})` : ""}`,
      replyTo: { name: data.name, email: data.email },
      text: body,
    },
    now,
  );
}

/** Monta o e-mail em texto puro. Nome e e-mail do replyTo já devem vir sem quebras de linha. */
export function buildMime(
  cfg: ContactConfig,
  mail: { subject: string; replyTo: { name: string; email: string }; text: string },
  now = new Date(),
): string {
  const domain = cfg.from.split("@")[1] ?? "localhost";
  const headers = [
    `Date: ${now.toUTCString().replace("GMT", "+0000")}`,
    `From: ${mimeHeader(cfg.fromName)} <${cfg.from}>`,
    `To: <${cfg.to}>`,
    `Reply-To: ${mimeHeader(mail.replyTo.name)} <${mail.replyTo.email}>`,
    `Subject: ${mimeHeader(mail.subject)}`,
    `Message-ID: <${randomBytes(16).toString("hex")}@${domain}>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "X-Mailer: fujii-site-contato",
  ];
  const b64 = Buffer.from(mail.text, "utf8")
    .toString("base64")
    .replace(/.{1,76}/g, "$&\r\n")
    .trimEnd();
  return `${headers.join("\r\n")}\r\n\r\n${b64}`;
}

export class SmtpError extends Error {
  constructor(
    public stage: string,
    public smtpCode = 0,
  ) {
    super(`smtp_${stage}`);
  }
}

/** Cliente SMTP mínimo (AUTH LOGIN sobre TLS implícito ou STARTTLS). */
export async function smtpSend(cfg: ContactConfig, message: string): Promise<void> {
  let socket: net.Socket | tls.TLSSocket;
  let buffer = "";
  let waiter: (() => void) | null = null;
  let failure: Error | null = null;

  const attach = (s: net.Socket | tls.TLSSocket) => {
    s.setEncoding("utf8");
    s.setTimeout(SMTP_TIMEOUT_MS, () => {
      failure = new SmtpError("timeout");
      s.destroy();
    });
    s.on("data", (chunk: string) => {
      buffer += chunk;
      waiter?.();
    });
    s.on("error", () => {
      failure ??= new SmtpError("socket");
      waiter?.();
    });
    s.on("close", () => {
      failure ??= new SmtpError("closed");
      waiter?.();
    });
  };

  const connect = () =>
    new Promise<net.Socket | tls.TLSSocket>((resolve, reject) => {
      const opts = {
        host: cfg.host,
        port: cfg.port,
        servername: cfg.host,
        timeout: SMTP_TIMEOUT_MS,
      };
      const s =
        cfg.secure === "ssl"
          ? tls.connect({ ...opts, minVersion: "TLSv1.2" }, () => resolve(s))
          : net.connect(opts, () => resolve(s));
      s.once("error", () => reject(new SmtpError("connect")));
      s.once("timeout", () => {
        s.destroy();
        reject(new SmtpError("connect"));
      });
    });

  /** Lê uma resposta completa (inclui multilinha "250-...") e devolve o código. */
  const read = async (stage: string): Promise<number> => {
    for (;;) {
      const lines = buffer.split("\r\n");
      for (let i = 0; i < lines.length - 1; i++) {
        const line = lines[i]!;
        if (line.length < 4 || line[3] !== "-") {
          buffer = lines.slice(i + 1).join("\r\n");
          return Number(line.slice(0, 3));
        }
      }
      if (failure) throw new SmtpError(stage);
      await new Promise<void>((r) => (waiter = r));
      waiter = null;
    }
  };

  const cmd = async (command: string | null, expected: number[], stage: string) => {
    if (command !== null) socket.write(`${command}\r\n`);
    const code = await read(stage);
    if (!expected.includes(code)) throw new SmtpError(stage, code);
  };

  socket = await connect();
  attach(socket);
  try {
    const ehlo = `EHLO ${cfg.from.split("@")[1] ?? "localhost"}`;
    await cmd(null, [220], "greeting");
    await cmd(ehlo, [250], "ehlo");
    if (cfg.secure === "starttls") {
      await cmd("STARTTLS", [220], "starttls");
      const plain = socket;
      plain.removeAllListeners("data");
      plain.removeAllListeners("close");
      plain.removeAllListeners("error");
      socket = await new Promise<tls.TLSSocket>((resolve, reject) => {
        const s = tls.connect({ socket: plain, servername: cfg.host, minVersion: "TLSv1.2" }, () =>
          resolve(s),
        );
        s.once("error", () => reject(new SmtpError("starttls")));
      });
      buffer = "";
      attach(socket);
      await cmd(ehlo, [250], "ehlo");
    }
    await cmd("AUTH LOGIN", [334], "auth");
    await cmd(Buffer.from(cfg.user).toString("base64"), [334], "auth");
    await cmd(Buffer.from(cfg.pass).toString("base64"), [235], "auth");
    await cmd(`MAIL FROM:<${cfg.from}>`, [250], "mail_from");
    await cmd(`RCPT TO:<${cfg.to}>`, [250, 251], "rcpt_to");
    await cmd("DATA", [354], "data");
    // "dot-stuffing" (RFC 5321 §4.5.2) e término com <CRLF>.<CRLF>
    await cmd(`${message.replace(/^\./gm, "..")}\r\n.`, [250], "data_end");
    try {
      await cmd("QUIT", [221], "quit");
    } catch {
      // A mensagem já foi aceita (250 após DATA); falha no QUIT não invalida o envio.
    }
  } finally {
    socket.destroy();
  }
}

// ---------------------------------------------------------------------------
// Handler

type Json = Record<string, unknown>;

function respond(
  status: number,
  code: string,
  message: string,
  extra: Json = {},
  headers: Record<string, string> = {},
) {
  return new Response(
    JSON.stringify({ ok: status >= 200 && status < 300, code, message, ...extra }),
    {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex",
        ...headers,
      },
    },
  );
}

export type HandlerDeps = {
  config?: ContactConfig | null;
  send?: (cfg: ContactConfig, message: string) => Promise<void>;
  now?: () => number;
};

export async function handleContact(request: Request, deps: HandlerDeps = {}): Promise<Response> {
  if (request.method !== "POST") {
    return respond(405, "method_not_allowed", "Método não permitido.", {}, { Allow: "POST" });
  }
  const cfg = deps.config === undefined ? loadConfig() : deps.config;
  if (!cfg) {
    console.error("contato: configuracao ausente ou incompleta");
    return respond(
      503,
      "not_configured",
      "O envio pelo formulário está temporariamente indisponível.",
    );
  }

  const origin = request.headers.get("origin") ?? "";
  const sameOrigin = origin !== "" && origin === new URL(request.url).origin;
  if (origin && !sameOrigin && !cfg.allowedOrigins.includes(origin)) {
    return respond(403, "forbidden_origin", "Origem não autorizada.");
  }
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return respond(415, "unsupported_media_type", "Formato de envio inválido.");
  }
  const raw = await request.text().catch(() => "");
  if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
    return respond(413, "too_large", "A mensagem excede o tamanho permitido.");
  }
  let input: Json;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    input = parsed as Json;
  } catch {
    return respond(400, "bad_request", "Não foi possível ler os dados enviados.");
  }

  // Honeypot: campo invisível para pessoas. Robôs que o preenchem recebem resposta neutra.
  if (cleanLine(input["website"]) !== "") return respond(200, "sent", "Mensagem enviada.");

  const elapsed = input["elapsed_ms"];
  if (typeof elapsed !== "number" || !Number.isInteger(elapsed) || elapsed < MIN_FILL_MS) {
    return respond(422, "too_fast", "Aguarde alguns segundos e envie novamente.");
  }
  const requestId = typeof input["request_id"] === "string" ? input["request_id"] : "";
  if (!/^[A-Za-z0-9-]{16,64}$/.test(requestId)) {
    return respond(400, "bad_request", "Não foi possível ler os dados enviados.");
  }

  const urgencyRaw = cleanLine(input["urgency"] ?? "normal");
  const profileRaw = cleanLine(input["profile"]);
  const pageRaw = cleanLine(input["page"]);
  const data: ContactValues = {
    name: cleanLine(input["name"]),
    email: cleanLine(input["email"]),
    phone: cleanLine(input["phone"]),
    area: cleanLine(input["area"]),
    urgency: URGENCIES.some((u) => u.value === urgencyRaw) ? urgencyRaw : "normal",
    profile: CLIENT_PROFILES.some((p) => p.value === profileRaw) ? profileRaw : "",
    // Só caminho do próprio site: qualquer outra coisa é descartada.
    page: /^\/[a-z0-9/-]{0,120}$/.test(pageRaw) ? pageRaw : "",
    message: cleanText(input["message"]),
  };
  const fields = validateContact(data);
  if (Object.keys(fields).length > 0) {
    return respond(422, "invalid", "Revise os campos indicados.", { fields });
  }

  const now = (deps.now ?? Date.now)();
  prune(now);
  const sentKey = `id:${requestId}`;
  const contentKey = `c:${hash(`${data.email.toLowerCase()}|${data.message}`)}`;
  if (sentMarkers.has(sentKey) || sentMarkers.has(contentKey)) {
    return respond(200, "duplicate", "Esta mensagem já havia sido recebida.");
  }
  if (inProgress.has(requestId)) {
    return respond(409, "in_progress", "Seu envio já está em processamento.");
  }

  const ip =
    (request.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const buckets: Array<[string, number]> = [
    [`ip:${hash(`${cfg.pass}|${ip}`)}`, cfg.maxPerIpPerHour],
    ["global", cfg.maxGlobalPerHour],
  ];
  const retryAfter = rateCheck(buckets, now, false);
  if (retryAfter !== null) {
    return respond(
      429,
      "rate_limited",
      "Muitas tentativas em pouco tempo. Tente novamente mais tarde ou fale pelo WhatsApp.",
      {},
      { "Retry-After": String(retryAfter) },
    );
  }

  inProgress.add(requestId);
  try {
    await (deps.send ?? smtpSend)(cfg, buildMessage(data, cfg, new Date(now)));
  } catch (e) {
    // Somente etapa e código numérico: nenhum dado do visitante vai para o log.
    const err = e instanceof SmtpError ? e : new SmtpError("unknown");
    console.error(`contato: falha smtp etapa=${err.stage} codigo=${err.smtpCode}`);
    return respond(502, "send_failed", "Não foi possível enviar sua mensagem agora.");
  } finally {
    inProgress.delete(requestId);
  }

  rateCheck(buckets, now, true);
  sentMarkers.set(sentKey, now);
  sentMarkers.set(contentKey, now);
  return respond(200, "sent", "Mensagem enviada.");
}
