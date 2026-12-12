import { afterEach, describe, expect, it, vi } from "vitest";
import { submitContact, type ContactValues } from "@/lib/contact";

const values: ContactValues = {
  name: "Maria Teste",
  email: "maria@example.com",
  phone: "(65) 99999-9999",
  area: "tributario",
  urgency: "normal",
  message: "Gostaria de uma orientação sobre execução fiscal.",
};
const meta = { requestId: "teste-request-0000000001", elapsedMs: 5000, website: "" };
const html = () => new Response("<html></html>", { headers: { "content-type": "text/html" } });
const ok = () => Response.json({ ok: true, code: "sent" });

afterEach(() => vi.unstubAllGlobals());

describe("submitContact", () => {
  it("usa a rota de servidor quando ela responde", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(ok());
    vi.stubGlobal("fetch", fetchMock);
    expect((await submitContact(values, meta)).kind).toBe("sent");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/contato");
  });

  it("cai para o PHP quando a rota devolve HTML (hospedagem estática)", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(html()).mockResolvedValueOnce(ok());
    vi.stubGlobal("fetch", fetchMock);
    expect((await submitContact(values, meta)).kind).toBe("sent");
    expect(fetchMock.mock.calls[1]?.[0]).toBe("/api/contato.php");
  });

  it("não reenvia quando a rota responde com erro do formulário", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ ok: false, code: "send_failed" }, { status: 502 }));
    vi.stubGlobal("fetch", fetchMock);
    expect((await submitContact(values, meta)).kind).toBe("error");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
