import { describe, expect, it, vi } from "vitest";

import { WebchatError, createWebchatClient } from "@/lib/webchat-client";

const BASE = "https://crm.exemplo.test/api/webchat";
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("webchat-client", () => {
  it("considera desligado quando o CRM falha ou responde enabled=false", async () => {
    const down = createWebchatClient(vi.fn().mockRejectedValue(new TypeError("offline")), BASE);
    expect(await down.isEnabled()).toBe(false);
    const off = createWebchatClient(vi.fn().mockResolvedValue(json(200, { enabled: false })), BASE);
    expect(await off.isEnabled()).toBe(false);
    const on = createWebchatClient(vi.fn().mockResolvedValue(json(200, { enabled: true })), BASE);
    expect(await on.isEnabled()).toBe(true);
  });

  it("primeira mensagem vai sem token, com consentimento, e não envia cookies", async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(201, { token: "t".repeat(43), messages: [] }));
    const r = await createWebchatClient(fetchMock, BASE).send({
      text: "Olá",
      consent: true,
      name: "Maria",
    });
    expect(r.token).toHaveLength(43);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(`${BASE}/message`);
    expect(init.credentials).toBe("omit");
    expect(init.headers.Authorization).toBeUndefined();
    expect(JSON.parse(init.body)).toEqual({ text: "Olá", consent: true, name: "Maria" });
  });

  it("repassa assistant=crm quando a IA do CRM atende a conversa (roteiro central)", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      json(201, {
        assistant: "crm",
        messages: [{ seq: 1, from: "assistant", text: "Oi", at: "" }],
      }),
    );
    const r = await createWebchatClient(fetchMock, BASE).send({
      text: "Olá",
      token: "t".repeat(43),
    });
    expect(r.assistant).toBe("crm");
    expect(r.messages[0]!.from).toBe("assistant");
  });

  it("mensagens seguintes e a leitura levam o token no cabeçalho, nunca no endereço", async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(200, { status: "open", messages: [] }));
    const c = createWebchatClient(fetchMock, BASE);
    await c.list("abc", 7);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(`${BASE}/messages?after=7`);
    expect(url).not.toContain("abc");
    expect(init.headers.Authorization).toBe("Bearer abc");
  });

  it("transforma erros do CRM em WebchatError com a mensagem dele", async () => {
    const c = createWebchatClient(
      vi
        .fn()
        .mockResolvedValue(json(429, { error: { code: "rate_limited", message: "Aguarde." } })),
      BASE,
    );
    await expect(c.send({ text: "x", token: "abc" })).rejects.toMatchObject({
      status: 429,
      code: "rate_limited",
      message: "Aguarde.",
    });
    await expect(
      createWebchatClient(vi.fn().mockRejectedValue(new TypeError("x")), BASE).list("abc"),
    ).rejects.toBeInstanceOf(WebchatError);
  });
});
