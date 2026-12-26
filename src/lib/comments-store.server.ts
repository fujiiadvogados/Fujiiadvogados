/*
 * Gravação dos comentários no PostgreSQL (Neon). Tabela em db/comentarios/0001_comentarios.sql.
 * Só consultas parametrizadas. Endereço do banco: COMMENTS_DATABASE_URL ou, na falta, DATABASE_URL.
 */
import postgres from "postgres";
import type { CommentKind, CommentStatus, PublicComment } from "@/lib/comments";

export type NewComment = {
  id: string;
  articleSlug: string;
  kind: CommentKind;
  name: string;
  email: string;
  message: string;
  requestId: string;
  moderationHash: string;
};

export type StoredComment = PublicComment & {
  email: string;
  status: CommentStatus;
  articleSlug: string;
};

export type CommentStore = {
  listPublished(articleSlug: string): Promise<PublicComment[]>;
  /** false = o mesmo envio já estava gravado. */
  insert(comment: NewComment): Promise<boolean>;
  find(id: string, moderationHash: string): Promise<StoredComment | null>;
  setStatus(id: string, moderationHash: string, status: CommentStatus): Promise<void>;
  remove(id: string, moderationHash: string): Promise<void>;
};

const MAX_LISTED = 200;

type Row = {
  id: string;
  article_slug: string;
  kind: CommentKind;
  author_name: string;
  author_email: string;
  message: string;
  status: CommentStatus;
  created_at: Date;
};

const toPublic = (
  row: Pick<Row, "id" | "kind" | "author_name" | "message" | "created_at">,
): PublicComment => ({
  id: row.id,
  name: row.author_name,
  kind: row.kind,
  message: row.message,
  createdAt: new Date(row.created_at).toISOString(),
});

export function createPostgresStore(url: string): CommentStore & { close(): Promise<void> } {
  const isLocal = ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
  const sql = postgres(url, {
    ssl: isLocal ? false : "verify-full",
    max: 1,
    idle_timeout: 20,
    connect_timeout: 10,
    // O endereço padrão do Neon passa por um pooler em modo de transação.
    prepare: false,
  });
  return {
    async listPublished(articleSlug) {
      const rows = await sql<Row[]>`
        SELECT id, kind, author_name, message, created_at FROM blog_comments
        WHERE article_slug = ${articleSlug} AND status = 'published'
        ORDER BY created_at DESC LIMIT ${MAX_LISTED}`;
      return rows.map(toPublic);
    },
    async insert(c) {
      const rows = await sql`
        INSERT INTO blog_comments
          (id, article_slug, kind, author_name, author_email, message, request_id, moderation_hash)
        VALUES (${c.id}, ${c.articleSlug}, ${c.kind}, ${c.name}, ${c.email}, ${c.message},
          ${c.requestId}, ${c.moderationHash})
        ON CONFLICT (request_id) DO NOTHING RETURNING id`;
      return rows.length > 0;
    },
    async find(id, moderationHash) {
      const [row] = await sql<Row[]>`
        SELECT id, article_slug, kind, author_name, author_email, message, status, created_at
        FROM blog_comments WHERE id = ${id} AND moderation_hash = ${moderationHash}`;
      if (!row) return null;
      return {
        ...toPublic(row),
        email: row.author_email,
        status: row.status,
        articleSlug: row.article_slug,
      };
    },
    async setStatus(id, moderationHash, status) {
      await sql`
        UPDATE blog_comments SET status = ${status}, updated_at = now()
        WHERE id = ${id} AND moderation_hash = ${moderationHash}`;
    },
    async remove(id, moderationHash) {
      await sql`
        DELETE FROM blog_comments WHERE id = ${id} AND moderation_hash = ${moderationHash}`;
    },
    close: () => sql.end(),
  };
}

let shared: CommentStore | undefined;

/** Banco do site, ou null enquanto ele não estiver ligado ao projeto na Vercel. */
export function getCommentStore(): CommentStore | null {
  const url = (process.env["COMMENTS_DATABASE_URL"] || process.env["DATABASE_URL"] || "").trim();
  if (!url) return null;
  shared ??= createPostgresStore(url);
  return shared;
}
