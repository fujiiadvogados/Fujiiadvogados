import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildSystemPrompt, handleChat, resetChatRateLimits } from "@/lib/chat-ai.server";

const env = { ANTHROPIC_API_KEY: "test-key" };
const req = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("https://site.test/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
const ask = { messages: [{ role: "user", text: "O que é usucapião?" }] };

describe("chat-ai", () => {
  beforeEach(() => resetChatRateLimits());

  it("sem chave, responde 503 e não chama a IA", async () => {
    const complete = vi.fn();
    const res = await handleChat(req(ask), { env: {}, complete });
    expect(res.status).toBe(503);
    expect(complete).not.toHaveBeenCalled();
  });

  it("responde com o texto da IA e usa o texto-base do escritório", async () => {
    const complete = vi.fn().mockResolvedValue("Usucapião é uma forma de adquirir a propriedade.");
    const res = await handleChat(req(ask), { env, complete });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ reply: "Usucapião é uma forma de adquirir a propriedade." });
    const args = complete.mock.calls[0]![0];
    expect(args.model).toBe("claude-haiku-5-5");
    expect(args.system).toContain("Nunca prometa");
    expect(args.messages).toEqual(ask.messages);
  });

  it("recusa outra origem, corpo inválido e conversa que não termina no visitante", async () => {
    const complete = vi.fn().mockResolvedValue("ok");
    expect(
      (await handleChat(req(ask, { Origin: "https://outro.site" }), { env, complete })).status,
    ).toBe(403);
    expect((await handleChat(req("{"), { env, complete })).status).toBe(400);
    expect(
      (await handleChat(req({ messages: [{ role: "assistant", text: "oi" }] }), { env, complete }))
        .status,
    ).toBe(400);
    expect(
      (
        await handleChat(req({ messages: [{ role: "user", text: "x".repeat(1001) }] }), {
          env,
          complete,
        })
      ).status,
    ).toBe(400);
    expect(complete).not.toHaveBeenCalled();
  });

  it("limita mensagens por IP", async () => {
    const complete = vi.fn().mockResolvedValue("ok");
    const h = { "x-forwarded-for": "203.0.113.9" };
    for (let i = 0; i < 20; i++) {
      expect((await handleChat(req(ask, h), { env, complete, now: () => 1000 })).status).toBe(200);
    }
    const res = await handleChat(req(ask, h), { env, complete, now: () => 1000 });
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBeTruthy();
  });

  it("falha da IA vira 502 sem expor detalhes", async () => {
    const complete = vi.fn().mockRejectedValue(new Error("segredo"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await handleChat(req(ask), { env, complete });
    expect(res.status).toBe(502);
    expect(JSON.stringify(await res.json())).not.toContain("segredo");
    expect(JSON.stringify(spy.mock.calls)).not.toContain("usucapião");
    spy.mockRestore();
  });

  it("com token e segredo, grava a resposta da IA na central do CRM", async () => {
    const token = "A".repeat(43);
    const complete = vi.fn().mockResolvedValue("Resposta da IA.");
    const crm = vi.fn().mockResolvedValue(Response.json({ seq: 7 }, { status: 201 }));
    const res = await handleChat(req({ ...ask, token }), {
      env: {
        ...env,
        WEBCHAT_SITE_SECRET: "s".repeat(40),
        CRM_WEBCHAT_URL: "https://crm.test/api/webchat/",
      },
      complete,
      fetch: crm as unknown as typeof fetch,
    });
    expect(await res.json()).toEqual({ reply: "Resposta da IA.", seq: 7 });
    const [url, init] = crm.mock.calls[0]!;
    expect(url).toBe("https://crm.test/api/webchat/assistant-reply");
    expect(init.headers).toMatchObject({
      Authorization: `Bearer ${token}`,
      "X-Webchat-Site-Secret": "s".repeat(40),
    });
    expect(JSON.parse(init.body)).toEqual({ text: "Resposta da IA." });
  });

  it("sem segredo ou com o CRM fora do ar, responde mesmo assim", async () => {
    const token = "B".repeat(43);
    const complete = vi.fn().mockResolvedValue("ok");
    const crm = vi.fn().mockRejectedValue(new Error("fora"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const semSegredo = await handleChat(req({ ...ask, token }), {
      env,
      complete,
      fetch: crm as unknown as typeof fetch,
    });
    expect(await semSegredo.json()).toEqual({ reply: "ok" });
    expect(crm).not.toHaveBeenCalled();
    const fora = await handleChat(req({ ...ask, token }), {
      env: { ...env, WEBCHAT_SITE_SECRET: "s".repeat(40) },
      complete,
      fetch: crm as unknown as typeof fetch,
    });
    expect(await fora.json()).toEqual({ reply: "ok" });
    expect((await handleChat(req({ ...ask, token: "curto" }), { env, complete })).status).toBe(400);
    spy.mockRestore();
  });

  it("texto-base traz os dados do escritório e as áreas", () => {
    const p = buildSystemPrompt();
    expect(p).toContain("+55 (65) 99234-8575");
    expect(p).toContain("Direito Médico e da Saúde");
    expect(p).toContain("OAB/MT");
  });
});
