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

  it("status informa se o CRM aceita arquivo (clipe) e o tamanho máximo", async () => {
    const withFiles = createWebchatClient(
      vi.fn().mockResolvedValue(json(200, { enabled: true, attachments: { maxBytes: 4194304 } })),
      BASE,
    );
    expect(await withFiles.status()).toEqual({ enabled: true, attachmentsMaxBytes: 4194304 });
    const old = createWebchatClient(vi.fn().mockResolvedValue(json(200, { enabled: true })), BASE);
    expect(await old.status()).toEqual({ enabled: true, attachmentsMaxBytes: null });
    const off = createWebchatClient(
      vi.fn().mockResolvedValue(json(200, { enabled: false, attachments: { maxBytes: 10 } })),
      BASE,
    );
    expect(await off.status()).toEqual({ enabled: false, attachmentsMaxBytes: null });
  });

  it("arquivo vai no corpo, com o nome codificado no cabeçalho e o token do visitante", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      json(201, {
        messages: [
          {
            seq: 3,
            from: "visitor",
            text: "Arquivo: Holerite março.pdf",
            at: "",
            file: { name: "Holerite março.pdf", size: 10 },
          },
        ],
      }),
    );
    const file = new Blob(["%PDF-1.7"], { type: "application/pdf" });
    const r = await createWebchatClient(fetchMock, BASE).upload({
      file,
      name: "Holerite março.pdf",
      token: "abc",
    });
    expect(r.messages[0]!.file?.name).toBe("Holerite março.pdf");
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(`${BASE}/attachment`);
    expect(init.method).toBe("POST");
    expect(init.body).toBe(file);
    expect(init.credentials).toBe("omit");
    expect(init.headers["Content-Type"]).toBe("application/pdf");
    expect(init.headers["X-File-Name"]).toBe("Holerite%20mar%C3%A7o.pdf");
    expect(init.headers.Authorization).toBe("Bearer abc");
  });

  it("erro de arquivo (tipo ou tamanho) chega com a mensagem do CRM", async () => {
    const c = createWebchatClient(
      vi
        .fn()
        .mockResolvedValue(
          json(415, { error: { code: "unsupported_file", message: "Envie PDF, foto ou Word." } }),
        ),
      BASE,
    );
    await expect(c.upload({ file: new Blob(["x"]), name: "a.exe" })).rejects.toMatchObject({
      status: 415,
      message: "Envie PDF, foto ou Word.",
    });
  });

  it("baixa o arquivo enviado pela equipe com o token da conversa, sem cookies", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("%PDF-1.7", { status: 200 }));
    const blob = await createWebchatClient(fetchMock, BASE).download(
      "abc",
      "0b7c4f3e-1111-4222-8333-444455556666",
    );
    expect(await blob.text()).toBe("%PDF-1.7");
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(`${BASE}/attachments/0b7c4f3e-1111-4222-8333-444455556666`);
    expect(init.headers.Authorization).toBe("Bearer abc");
    expect(init.credentials).toBe("omit");
    const denied = createWebchatClient(
      vi.fn().mockResolvedValue(new Response("", { status: 404 })),
      BASE,
    );
    await expect(denied.download("abc", "x")).rejects.toMatchObject({ status: 404 });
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

  it("conversa apagada pela equipe (401): reenvia uma vez sem o token e devolve o token novo", async () => {
    const gone = () => json(401, { error: { code: "unauthorized", message: "Sessão inválida" } });
    const created = () => json(201, { token: "novo", assistant: "crm", messages: [] });

    const forText = vi.fn().mockResolvedValueOnce(gone()).mockResolvedValueOnce(created());
    const sent = await createWebchatClient(forText, BASE).send({ text: "Olá", token: "antigo" });
    expect(sent.token).toBe("novo");
    expect(forText).toHaveBeenCalledTimes(2);
    expect(forText.mock.calls[0]![1].headers.Authorization).toBe("Bearer antigo");
    expect(forText.mock.calls[1]![1].headers.Authorization).toBeUndefined();
    expect(forText.mock.calls[1]![1].body).toBe(JSON.stringify({ text: "Olá" }));

    const forFile = vi.fn().mockResolvedValueOnce(gone()).mockResolvedValueOnce(created());
    const file = new Blob(["%PDF-1.7"], { type: "application/pdf" });
    const up = await createWebchatClient(forFile, BASE).upload({
      file,
      name: "a.pdf",
      token: "antigo",
    });
    expect(up.token).toBe("novo");
    expect(forFile.mock.calls[1]![1].headers.Authorization).toBeUndefined();
    expect(forFile.mock.calls[1]![1].body).toBe(file);
  });

  it("não reenvia em outros erros, sem token ou mais de uma vez", async () => {
    const limited = vi.fn().mockImplementation(async () => json(429, {}));
    await expect(
      createWebchatClient(limited, BASE).send({ text: "Olá", token: "abc" }),
    ).rejects.toMatchObject({ status: 429 });
    expect(limited).toHaveBeenCalledTimes(1);

    const denied = vi.fn().mockImplementation(async () => json(401, {}));
    const client = createWebchatClient(denied, BASE);
    await expect(client.send({ text: "Olá" })).rejects.toMatchObject({ status: 401 });
    expect(denied).toHaveBeenCalledTimes(1);
    await expect(client.send({ text: "Olá", token: "abc" })).rejects.toMatchObject({ status: 401 });
    expect(denied).toHaveBeenCalledTimes(3);
  });
});
