import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  __resetContactState,
  buildMessage,
  handleContact,
  loadConfig,
  type ContactConfig,
} from "@/lib/contact.server";

const cfg: ContactConfig = {
  host: "smtp.exemplo.test",
  port: 465,
  secure: "ssl",
  user: "site@exemplo.test",
  pass: "senha-de-teste",
  from: "site@exemplo.test",
  fromName: "Site",
  to: "destino@exemplo.test",
  allowedOrigins: [],
  maxPerIpPerHour: 5,
  maxGlobalPerHour: 40,
};

const valid = {
  name: "Maria Teste",
  email: "maria@exemplo.test",
  phone: "(65) 99999-0000",
  area: "tributario",
  urgency: "prioritaria",
  message: "Preciso de orientação sobre um tributo.",
  request_id: "abcdef0123456789abcd",
  elapsed_ms: 8000,
  website: "",
};

function req(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://site.test/api/contato", {
    method: "POST",
    headers: { "content-type": "application/json", origin: "https://site.test", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("formulário de contato (servidor)", () => {
  beforeEach(() => __resetContactState());

  it("sem variáveis de ambiente responde 503 em JSON (não HTML nem código-fonte)", async () => {
    const res = await handleContact(req(valid), { config: null });
    expect(res.status).toBe(503);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect((await res.json()).code).toBe("not_configured");
  });

  it("envia e confirma com code=sent; repetição vira duplicate", async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    const res = await handleContact(req(valid), { config: cfg, send });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, code: "sent" });
    expect(send).toHaveBeenCalledOnce();
    const again = await handleContact(req(valid), { config: cfg, send });
    expect((await again.json()).code).toBe("duplicate");
    expect(send).toHaveBeenCalledOnce();
  });

  it("leva perfil e página de origem ao e-mail e descarta valores desconhecidos", async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    const text = (call: number) =>
      Buffer.from(String(send.mock.calls[call]![1]).split("\r\n\r\n")[1]!, "base64").toString(
        "utf8",
      );
    const page = "/orientacao/socio-cobrado-por-divida-da-empresa";
    await handleContact(req({ ...valid, profile: "empresa", page }), { config: cfg, send });
    expect(text(0)).toContain("Perfil: Empresa ou sócio");
    expect(text(0)).toContain("Situação da página: Sou sócio e fui cobrado");
    expect(text(0)).toContain(`Página de origem: ${page}`);

    const other = {
      ...valid,
      request_id: "fedcba9876543210fedc",
      message: "Outra mensagem de teste.",
    };
    await handleContact(req({ ...other, profile: "x", page: "https://mau.test/" }), {
      config: cfg,
      send,
    });
    expect(text(1)).toContain("Perfil: Não informado");
    expect(text(1)).not.toContain("mau.test");
  });

  it("falha do SMTP vira 502 send_failed sem dados do visitante no log", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const send = vi.fn().mockRejectedValue(new Error("boom"));
    const res = await handleContact(req(valid), { config: cfg, send });
    expect(res.status).toBe(502);
    expect((await res.json()).code).toBe("send_failed");
    expect(JSON.stringify(log.mock.calls)).not.toContain("maria");
    log.mockRestore();
  });

  it("valida campos, honeypot, tempo mínimo e origem", async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    const bad = await handleContact(req({ ...valid, email: "x" }), { config: cfg, send });
    expect(bad.status).toBe(422);
    expect((await bad.json()).fields.email).toBeTruthy();
    const fast = await handleContact(req({ ...valid, elapsed_ms: 100 }), { config: cfg, send });
    expect((await fast.json()).code).toBe("too_fast");
    const bot = await handleContact(req({ ...valid, website: "spam" }), { config: cfg, send });
    expect((await bot.json()).code).toBe("sent");
    const other = await handleContact(req(valid, { origin: "https://malicioso.test" }), {
      config: cfg,
      send,
    });
    expect(other.status).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });

  it("limita a 5 envios por IP por hora", async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    for (let i = 0; i < 5; i++) {
      const r = await handleContact(
        req({
          ...valid,
          request_id: `req-${i}-aaaaaaaaaaaaaa`,
          message: `Mensagem número ${i} de teste.`,
        }),
        { config: cfg, send },
      );
      expect((await r.json()).code).toBe("sent");
    }
    const r = await handleContact(
      req({ ...valid, request_id: "req-9-aaaaaaaaaaaaaa", message: "Outra mensagem de teste." }),
      { config: cfg, send },
    );
    expect(r.status).toBe(429);
  });

  it("cabeçalhos não aceitam quebra de linha (injeção)", () => {
    const msg = buildMessage(
      {
        name: "A",
        email: "a@b.test",
        phone: "65999990000",
        area: "tributario",
        urgency: "normal",
        message: "ok ok ok ok",
      },
      cfg,
    );
    expect(msg).toContain("Reply-To: =?UTF-8?B?");
    expect(msg).toContain("To: <destino@exemplo.test>");
  });

  it("lê a configuração das variáveis de ambiente", () => {
    expect(loadConfig({})).toBeNull();
    const c = loadConfig({
      CONTACT_SMTP_HOST: "smtp.exemplo.test",
      CONTACT_SMTP_USER: "site@exemplo.test",
      CONTACT_SMTP_PASS: "x",
      CONTACT_TO_EMAIL: "destino@exemplo.test",
      CONTACT_SMTP_PORT: "587",
    });
    expect(c).toMatchObject({ port: 587, secure: "starttls", from: "site@exemplo.test" });
    const t = loadConfig({
      CONTACT_SMTP_HOST: "smtp.exemplo.test",
      CONTACT_SMTP_USER: "site@exemplo.test",
      CONTACT_SMTP_PASS: " senha-colada\n",
      CONTACT_TO_EMAIL: "destino@exemplo.test",
    });
    expect(t?.pass).toBe("senha-colada");
  });
});
