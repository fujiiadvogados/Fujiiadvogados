-- Comentários públicos do blog (banco Neon ligado ao projeto do site na Vercel).
-- Rodar uma vez no SQL Editor do Neon. Pode ser repetido sem efeito colateral.
BEGIN;

CREATE TABLE IF NOT EXISTS blog_comments (
  id                uuid PRIMARY KEY,
  article_slug      text NOT NULL,
  kind              text NOT NULL CHECK (kind IN ('comentario', 'critica', 'elogio')),
  author_name       text NOT NULL CHECK (char_length(author_name) BETWEEN 2 AND 80),
  author_email      text NOT NULL CHECK (char_length(author_email) <= 254),
  message           text NOT NULL CHECK (char_length(message) BETWEEN 3 AND 2000),
  status            text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published')),
  -- Evita gravar duas vezes o mesmo envio (duplo clique ou nova tentativa).
  request_id        text NOT NULL UNIQUE,
  -- SHA-256 do código do link de moderação; o código só existe no e-mail do escritório.
  moderation_hash   text NOT NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS blog_comments_article_idx
  ON blog_comments (article_slug, status, created_at);

COMMIT;
