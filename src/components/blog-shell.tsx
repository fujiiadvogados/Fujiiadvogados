import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChatAssistant } from "@/components/chat-assistant";
import { areas, formatDate, getArea, type Article } from "@/lib/content";

/** Navegação própria do blog, exibida logo abaixo do cabeçalho do site. */
export function BlogNav() {
  return (
    <div className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-6xl items-center gap-6 overflow-x-auto px-5 py-3 text-xs uppercase tracking-[0.18em]">
        <Link
          to="/blog"
          className="shrink-0 text-muted-foreground hover:text-gold-deep"
          activeProps={{ className: "text-gold-deep" }}
          activeOptions={{ exact: true }}
        >
          Blog
        </Link>
        <Link
          to="/blog/biblioteca"
          className="shrink-0 text-muted-foreground hover:text-gold-deep"
          activeProps={{ className: "text-gold-deep" }}
        >
          Biblioteca
        </Link>
        <span aria-hidden className="h-4 w-px shrink-0 bg-border" />
        {areas.map((a) => (
          <Link
            key={a.slug}
            to="/blog/area/$slug"
            params={{ slug: a.slug }}
            className="shrink-0 text-muted-foreground hover:text-gold-deep"
            activeProps={{ className: "text-gold-deep" }}
          >
            {a.short}
          </Link>
        ))}
      </div>
    </div>
  );
}

function BlogNotice() {
  return (
    <div className="mx-auto mt-24 max-w-6xl px-5">
      <div className="flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        <p>
          Conteúdo de caráter informativo e acadêmico. Não substitui a consulta a um advogado para a
          análise do caso concreto.
        </p>
        <Link className="shrink-0 underline hover:text-foreground" to="/blog/admin">
          Administração editorial
        </Link>
      </div>
    </div>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <BlogNav />
      <main id="conteudo" className="flex-1 pb-16">
        {children}
        <BlogNotice />
      </main>
      <SiteFooter />
      <ChatAssistant />
    </div>
  );
}

export function ArticleCard({ article, large }: { article: Article; large?: boolean }) {
  const area = getArea(article.area);
  return (
    <Link
      to="/blog/artigo/$slug"
      params={{ slug: article.slug }}
      className="group block border-t border-border pt-5"
    >
      <div className="flex items-center gap-3">
        <span className="eyebrow">{area?.name}</span>
        <span className="text-xs text-muted-foreground">· {article.type}</span>
      </div>
      <h3
        className={`mt-3 text-foreground group-hover:text-gold-deep transition-colors leading-tight ${large ? "text-4xl md:text-5xl" : "text-2xl"}`}
      >
        {article.title}
      </h3>
      <p className="mt-3 text-muted-foreground">{article.excerpt}</p>
      <p className="mt-4 text-xs text-muted-foreground">
        {formatDate(article.date)} · {article.readMinutes} min de leitura
      </p>
    </Link>
  );
}
