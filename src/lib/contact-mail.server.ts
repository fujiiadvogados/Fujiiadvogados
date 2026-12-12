import nodemailer from "nodemailer";

import { AREAS } from "@/lib/areas";
import { URGENCIES, validateContact, type ContactValues } from "@/lib/contact";

/**
 * Envio do formulário de contato sem PHP (usado quando o site roda na Vercel).
 * Mesmas regras e mesmas respostas JSON de public/api/contato.php, para o
 * front-end tratar os dois endpoints do mesmo jeito.
 *
 * Variáveis de ambiente (painel da Vercel, nunca no código):
 *   CONTACT_SMTP_HOST, CONTACT_SMTP_PORT, CONTACT_SMTP_USER, CONTACT_SMTP_PASS,
 *   CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL (opcional), CONTACT_ALLOWED_ORIGINS (opcional).
 */

const MIN_FILL_MS = 3000;
const MAX_BODY_BYTES = 20_000;
const RECENT_TTL_MS = 30 * 60 * 1000;

// Melhor esforço contra duplo envio (memória da instância; não é compartilhada entre instâncias).
const recent = new Map<string, number>();

function json(status: number, code: string, message: string, extra: Record<string, unknown> = {}) {
  return Response.json(
    { ok: status >= 200 && status < 300, code, message, ...extra },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function cleanLine(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\x00-\x1F\x7F]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\x00-\x08\x0B-\x1F\x7F]+/g, "")
    .trim();
}

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

export async function handleContactRequest(request: Request): Promise<Response> {
  const host = env("CONTACT_SMTP_HOST");
  const user = env("CONTACT_SMTP_USER");
  const pass = process.env["CONTACT_SMTP_PASS"] ?? "";
  const to = env("CONTACT_TO_EMAIL");
  if (!host || !user || !pass || !to) {
    console.error("contato: configuracao SMTP ausente ou incompleta");
    return json(503, "not_configured", "O envio pelo formulário está temporariamente indisponível.");
  }

  const origin = request.headers.get("origin");
  const allowed = env("CONTACT_ALLOWED_ORIGINS")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  const sameOrigin = origin === new URL(request.url).origin;
  if (origin && !sameOrigin && !allowed.includes(origin)) {
    return json(403, "forbidden_origin", "Origem não autorizada.");
  }

  if (!(request.headers.get("content-type") ?? "").includes("application/json")) {
    return json(415, "unsupported_media_type", "Formato de envio inválido.");
  }
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json(413, "too_large", "A mensagem excede o tamanho permitido.");
  }
  let input: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("json");
    input = parsed as Record<string, unknown>;
  } catch {
    return json(400, "bad_request", "Não foi possível ler os dados enviados.");
  }

  // Honeypot: robôs que preenchem o campo invisível recebem resposta neutra.
  if (cleanLine(input["website"]) !== "") return json(200, "sent", "Mensagem enviada.");

  const elapsed = input["elapsed_ms"];
  if (typeof elapsed !== "number" || !Number.isInteger(elapsed) || elapsed < MIN_FILL_MS) {
    return json(422, "too_fast", "Aguarde alguns segundos e envie novamente.");
  }

  const requestId = typeof input["request_id"] === "string" ? input["request_id"] : "";
  if (!/^[A-Za-z0-9-]{16,64}$/.test(requestId)) {
    return json(400, "bad_request", "Não foi possível ler os dados enviados.");
  }

  const values: ContactValues = {
    name: cleanLine(input["name"]),
    email: cleanLine(input["email"]),
    phone: cleanLine(input["phone"]),
    area: cleanLine(input["area"]),
    urgency: cleanLine(input["urgency"]) || "normal",
    message: cleanText(input["message"]),
  };
  const errors = validateContact(values);
  if (Object.keys(errors).length > 0) {
    return json(422, "invalid", "Revise os campos indicados.", { fields: errors });
  }

  const now = Date.now();
  for (const [key, at] of recent) if (now - at > RECENT_TTL_MS) recent.delete(key);
  const contentKey = `${values.email.toLowerCase()}|${values.message}`;
  if (recent.has(requestId) || recent.has(contentKey)) {
    return json(200, "duplicate", "Esta mensagem já havia sido recebida.");
  }

  const area = AREAS.find((a) => a.slug === values.area)?.title ?? values.area;
  const urgency =
    URGENCIES.find((u) => u.value === values.urgency)?.label ?? URGENCIES[0].label;
  const from = env("CONTACT_FROM_EMAIL") || user;
  const receivedAt = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Cuiaba",
  }).format(new Date());

  const text = [
    "Nova mensagem enviada pelo formulário de contato do site.",
    "",
    `Nome: ${values.name}`,
    `E-mail: ${values.email}`,
    `Telefone/WhatsApp: ${values.phone}`,
    `Área de interesse: ${area}`,
    `Urgência: ${urgency}`,
    "",
    "Mensagem:",
    values.message,
    "",
    "—",
    `Recebido em ${receivedAt} (horário de Cuiabá).`,
    'Use "Responder" para escrever diretamente ao e-mail informado pelo visitante.',
  ].join("\n");

  const port = Number(env("CONTACT_SMTP_PORT") || "465");
  try {
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 15_000,
      greetingTimeout: 15_000,
      socketTimeout: 15_000,
    });
    await transport.sendMail({
      from: { name: "Site Fujii Advocacia", address: from },
      to,
      replyTo: { name: values.name, address: values.email },
      subject: `Contato pelo site — ${area}`,
      text,
      headers: { "X-Mailer": "fujii-site-contato" },
    });
  } catch (error) {
    // Nenhum dado do visitante vai para o log.
    const code = (error as { code?: unknown; responseCode?: unknown } | null) ?? {};
    console.error("contato: falha smtp", code.code ?? "", code.responseCode ?? "");
    return json(502, "send_failed", "Não foi possível enviar sua mensagem agora.");
  }

  recent.set(requestId, now);
  recent.set(contentKey, now);
  return json(200, "sent", "Mensagem enviada.");
}
