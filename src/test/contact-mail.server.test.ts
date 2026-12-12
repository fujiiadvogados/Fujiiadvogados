import { describe, expect, it, beforeEach } from "vitest";
import { handleContactRequest } from "@/lib/contact-mail.server";

const valid = {
  name: "Maria Teste",
  email: "maria@example.com",
  phone: "(65) 99999-9999",
  area: "tributario",
  urgency: "normal",
  message: "Gostaria de uma orientação sobre execução fiscal.",
  website: "",
  elapsed_ms: 5000,
};

function req(body: unknown, origin = "https://www.fujiiadvogados.com.br") {
  return new Request("https://www.fujiiadvogados.com.br/api/contato", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify(body),
  });
}
let n = 0;
const id = () => `teste-request-${Date.now()}-${n++}`;

describe("handleContactRequest", () => {
  beforeEach(() => {
    process.env["CONTACT_SMTP_HOST"] = "127.0.0.1";
    process.env["CONTACT_SMTP_PORT"] = process.env["TEST_SMTP_PORT"] ?? "2525";
    process.env["CONTACT_SMTP_USER"] = "atendimento@example.com";
    process.env["CONTACT_SMTP_PASS"] = "x";
    process.env["CONTACT_TO_EMAIL"] = "atendimento@example.com";
  });

  it("responde not_configured sem SMTP", async () => {
    delete process.env["CONTACT_SMTP_HOST"];
    const r = await handleContactRequest(req({ ...valid, request_id: id() }));
    expect(r.status).toBe(503);
    expect((await r.json()).code).toBe("not_configured");
  });

  it("recusa outra origem", async () => {
    const r = await handleContactRequest(req({ ...valid, request_id: id() }, "https://evil.example"));
    expect((await r.json()).code).toBe("forbidden_origin");
  });

  it("recusa envio rápido demais", async () => {
    const r = await handleContactRequest(req({ ...valid, elapsed_ms: 500, request_id: id() }));
    expect((await r.json()).code).toBe("too_fast");
  });

  it("valida campos", async () => {
    const r = await handleContactRequest(req({ ...valid, email: "x", request_id: id() }));
    const data = await r.json();
    expect(r.status).toBe(422);
    expect(data.fields.email).toBeTruthy();
  });

  it("honeypot responde sent sem enviar", async () => {
    const r = await handleContactRequest(req({ ...valid, website: "spam", request_id: id() }));
    expect((await r.json()).code).toBe("sent");
  });

  it.runIf(process.env["TEST_SMTP_PORT"])("envia pelo SMTP e evita duplicado", async () => {
    const request_id = id();
    const r = await handleContactRequest(req({ ...valid, request_id }));
    expect((await r.json()).code).toBe("sent");
    const again = await handleContactRequest(req({ ...valid, request_id }));
    expect((await again.json()).code).toBe("duplicate");
  });
});
