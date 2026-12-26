import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  __resetCommentLimits,
  handleCreateComment,
  handleListComments,
  handleModerateComment,
} from "@/lib/comments.server";
import type { CommentStore, NewComment, StoredComment } from "@/lib/comments-store.server";
import type { ContactConfig } from "@/lib/contact.server";
import { visibleArticles } from "@/lib/content";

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
const slug = visibleArticles(false)[0]!.slug;
const valid = {
  article: slug,
  name: "Maria Teste",
  email: "maria@exemplo.test",
  kind: "critica",
  message: "Discordo do segundo ponto.\nFaltou citar a lei.",
  consent: true,
  website: "",
  elapsed_ms: 8000,
  request_id: "abcdef0123456789abcd",
};

function memoryStore() {
  const rows: Array<NewComment & { status: StoredComment["status"] }> = [];
  const match = (id: string, hash: string) => (r: NewComment) =>
    r.id === id && r.moderationHash === hash;
  const createdAt = "2026-12-26T12:00:00.000Z";
  const store: CommentStore = {
    listPublished: async (s) =>
      rows
        .filter((r) => r.articleSlug === s && r.status === "published")
        .map(({ id, name, kind, message }) => ({ id, name, kind, message, createdAt })),
    insert: async (c) => {
      if (rows.some((r) => r.requestId === c.requestId)) return false;
      rows.push({ ...c, status: "pending" });
      return true;
    },
    find: async (id, hash) => {
      const r = rows.find(match(id, hash));
      return r ? { ...r, createdAt } : null;
    },
    setStatus: async (id, hash, status) => {
      const r = rows.find(match(id, hash));
      if (r) r.status = status;
    },
    remove: async (id, hash) => {
      const i = rows.findIndex(match(id, hash));
      if (i >= 0) rows.splice(i, 1);
    },
  };
  return { rows, store };
}

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`https://site.test${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: "https://site.test", ...headers },
    body: JSON.stringify(body),
  });
const listReq = (s = slug) => new Request(`https://site.test/api/comentarios?artigo=${s}`);
const mailText = (mail: string) =>
  Buffer.from(mail.split("\r\n\r\n")[1]!, "base64").toString("utf8");

describe("comentários do blog (servidor)", () => {
  beforeEach(() => __resetCommentLimits());

  it("fica desligado sem banco, sem e-mail ou sem a tabela", async () => {
    const { store } = memoryStore();
    const off = { enabled: false, comments: [] };
    expect(
      await (await handleListComments(listReq(), { store: null, config: cfg })).json(),
    ).toEqual(off);
    expect(await (await handleListComments(listReq(), { store, config: null })).json()).toEqual(
      off,
    );
    const noTable = {
      ...store,
      listPublished: () => Promise.reject(Object.assign(new Error(), { code: "42P01" })),
    };
    expect(
      await (await handleListComments(listReq(), { store: noTable, config: cfg })).json(),
    ).toEqual(off);
    expect((await handleCreateComment(post("/", valid), { store: null, config: cfg })).status).toBe(
      503,
    );
  });

  it("só aparece depois de publicado pelo link do e-mail, sem expor o e-mail do leitor", async () => {
    const { rows, store } = memoryStore();
    const send = vi.fn().mockResolvedValue(undefined);
    const deps = { store, config: cfg, send };
    expect((await handleCreateComment(post("/", valid), deps)).status).toBe(200);
    expect(rows).toHaveLength(1);

    const list = async () => (await handleListComments(listReq(), deps)).json();
    expect((await list()).comments).toEqual([]);

    const text = mailText(send.mock.calls[0]![1] as string);
    const [, id, token] = /\/blog\/moderar#([^.\s]+)\.(\S+)/.exec(text)!;
    expect(JSON.stringify(rows)).not.toContain(token);
    const moderate = (action: string, t = token) =>
      handleModerateComment(post("/", { id, token: t, action }), deps);

    expect((await moderate("publicar", "x".repeat(43))).status).toBe(404);
    expect((await list()).comments).toEqual([]);

    expect((await (await moderate("ver")).json()).comment).toMatchObject({
      status: "pending",
      email: valid.email,
    });
    await moderate("publicar");
    const shown = await list();
    expect(shown.comments).toMatchObject([{ name: "Maria Teste", kind: "critica" }]);
    expect(JSON.stringify(shown)).not.toContain(valid.email);

    await moderate("retirar");
    expect((await list()).comments).toEqual([]);
    await moderate("excluir");
    expect(rows).toHaveLength(0);
    expect((await moderate("ver")).status).toBe(404);
  });

  it("reenvio do mesmo pedido não duplica nem manda outro e-mail", async () => {
    const { rows, store } = memoryStore();
    const send = vi.fn().mockResolvedValue(undefined);
    await handleCreateComment(post("/", valid), { store, config: cfg, send });
    const again = await handleCreateComment(post("/", valid), { store, config: cfg, send });
    expect(again.status).toBe(200);
    expect(rows).toHaveLength(1);
    expect(send).toHaveBeenCalledOnce();
  });

  it("se o aviso falhar, desfaz a gravação e pede nova tentativa", async () => {
    const { rows, store } = memoryStore();
    const send = vi.fn().mockRejectedValue(new Error("smtp"));
    const res = await handleCreateComment(post("/", valid), { store, config: cfg, send });
    expect(res.status).toBe(503);
    expect(rows).toHaveLength(0);
  });

  it("recusa campos inválidos, links, falta de aceite, artigo inexistente, robô e outra origem", async () => {
    const { rows, store } = memoryStore();
    const send = vi.fn().mockResolvedValue(undefined);
    const create = (over: object, headers = {}) =>
      handleCreateComment(post("/", { ...valid, ...over }, headers), { store, config: cfg, send });

    const bad = await create({
      name: "",
      email: "x",
      message: "veja https://spam.test",
      consent: false,
    });
    expect(bad.status).toBe(422);
    expect(Object.keys((await bad.json()).fields).sort()).toEqual([
      "consent",
      "email",
      "message",
      "name",
    ]);
    expect((await create({ kind: "outro" })).status).toBe(400);
    expect((await create({ article: "nao-existe" })).status).toBe(404);
    expect((await create({ elapsed_ms: 100 })).status).toBe(422);
    expect((await create({}, { origin: "https://outro.test" })).status).toBe(403);
    expect((await create({ website: "http://robo" })).status).toBe(200);
    expect(rows).toHaveLength(0);
    expect(send).not.toHaveBeenCalled();
  });

  it("quebra de linha no nome não cria cabeçalho no e-mail", async () => {
    const { store } = memoryStore();
    const send = vi.fn().mockResolvedValue(undefined);
    await handleCreateComment(post("/", { ...valid, name: "Ana\r\nBcc: x@y.test" }), {
      store,
      config: cfg,
      send,
    });
    expect((send.mock.calls[0]![1] as string).split("\r\n\r\n")[0]).not.toMatch(/^Bcc:/m);
  });

  it("limita envios por IP", async () => {
    const { store } = memoryStore();
    const send = vi.fn().mockResolvedValue(undefined);
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const body = { ...valid, request_id: `abcdef0123456789abc${i}` };
      statuses.push(
        (await handleCreateComment(post("/", body), { store, config: cfg, send })).status,
      );
    }
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
  });
});
