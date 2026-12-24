import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChatAssistant } from "@/components/chat-assistant";
import { blogAreas, formatDate, getArea, type Article } from "@/lib/blog-meta";
import { areaIcon } from "@/lib/area-icons";

/** Navegação própria do blog, exibida logo abaixo do cabeçalho do site. */
export function BlogNav() {
  return (
    <nav aria-label="Navegação do blog" className="border-b border-border bg-background">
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
        {blogAreas.map((a) => {
          const Icon = areaIcon(a.slug);
          return (
            <Link
              key={a.slug}
              to="/blog/area/$slug"
              params={{ slug: a.slug }}
              className="inline-flex shrink-0 items-center gap-1.5 text-muted-foreground hover:text-gold-deep"
              activeProps={{ className: "text-gold-deep" }}
            >
              <Icon aria-hidden className="size-3.5" />
              {a.short}
            </Link>
          );
        })}
      </div>
    </nav>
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
        <Link className="shrink-0 underline hover:text-foreground" to="/blog/admin" rel="nofollow">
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
  const Icon = areaIcon(article.area);
  return (
    <Link
      to="/blog/artigo/$slug"
      params={{ slug: article.slug }}
      className="group flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[0.7rem] font-medium uppercase tracking-[0.12em] text-gold-deep">
          <Icon aria-hidden className="size-3.5" />
          {area?.short ?? area?.name}
        </span>
        <span className="rounded-full border border-border px-3 py-1 text-[0.7rem] text-muted-foreground">
          {article.type}
        </span>
      </div>
      <h3
        className={`mt-4 text-foreground group-hover:text-gold-deep transition-colors leading-tight ${large ? "text-3xl md:text-5xl" : "text-2xl"}`}
      >
        {article.title}
      </h3>
      <p className="mt-3 flex-1 text-muted-foreground">{article.excerpt}</p>
      <p className="mt-5 text-xs text-muted-foreground">
        {formatDate(article.date)} · {article.readMinutes} min de leitura
      </p>
    </Link>
  );
}
