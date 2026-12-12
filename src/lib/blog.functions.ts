import { createServerFn } from "@tanstack/react-start";

import { showDrafts, visibleArticles } from "@/lib/blog";

/*
 * A decisão de mostrar rascunhos fica no servidor (VERCEL_ENV), para valer também
 * na navegação pelo navegador. Em produção só saem os artigos "publicado".
 */
export const listBlogArticles = createServerFn({ method: "GET" }).handler(async () => {
  const drafts = showDrafts();
  return { drafts, articles: visibleArticles(drafts) };
});
