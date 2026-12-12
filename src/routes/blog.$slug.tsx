import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter, WhatsappFab } from "@/components/site-footer";
import { formatBlogDate, getBlogArea, isLive } from "@/lib/blog";
import { listBlogArticles } from "@/lib/blog.functions";
import { SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const { articles } = await listBlogArticles();
    const article = articles.find((a) => a.slug === params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Artigo não encontrado — Fujii Advocacia & Consultoria Jurídica" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { article } = loaderData;
    const title = `${article.title} | Blog Fujii Advocacia`;
    const url = `${SITE_URL}/blog/${params.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: article.excerpt },
        { property: "og:title", content: title },
        { property: "og:description", content: article.excerpt },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary" },
        ...(!isLive(article) ? [{ name: "robots", content: "noindex" }] : []),
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  notFoundComponent: ArticleNotFound,
  component: ArticlePage,
});

function BackToBlog() {
  return (
    <Link
      to="/blog"
      className="inline-flex min-h-11 items-center gap-2 text-xs tracking-[0.16em] text-muted-foreground uppercase hover:text-gold-ink"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      Blog
    </Link>
  );
}

function ArticleNotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-[5vw] py-24 sm:px-8">
        <BackToBlog />
        <h1 className="mt-6 text-3xl text-primary">Artigo não encontrado</h1>
        <p className="mt-4 text-muted-foreground">
          Esse artigo não existe ou ainda não foi publicado.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}

function ArticlePage() {
  const { article } = Route.useLoaderData();
  const area = getBlogArea(article.area);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        <article className="mx-auto w-full max-w-3xl px-[5vw] py-12 sm:px-8 sm:py-16">
          <BackToBlog />
          <p className="mt-6 text-xs tracking-[0.2em] text-gold-ink uppercase">
            {area?.name ?? article.area} · {article.type}
          </p>
          <h1 className="mt-3 text-3xl leading-tight text-primary sm:text-4xl lg:text-5xl">
            {article.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{article.excerpt}</p>
          <p className="mt-5 text-xs text-muted-foreground">
            Fujii Advocacia · {formatBlogDate(article.date)} · {article.readMinutes} min de leitura
          </p>

          {!isLive(article) && (
            <p className="mt-6 border-l-2 border-gold bg-secondary p-4 text-sm text-secondary-foreground">
              {article.status === "rascunho"
                ? "Rascunho em revisão. Este texto aparece só na prévia e não está publicado."
                : `Agendado: entra no ar automaticamente em ${formatBlogDate(article.date)}.`}
            </p>
          )}

          <div className="mt-8 h-px w-20 rule-gold" />

          <div className="mt-8 space-y-10">
            {article.sections.map((s) => (
              <section key={s.heading}>
                <h2 className="text-2xl text-primary">{s.heading}</h2>
                <div className="mt-4 space-y-4 text-base leading-relaxed text-foreground">
                  {s.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                {s.quote && (
                  <blockquote className="mt-5 border-l-2 border-gold pl-5 text-lg leading-relaxed text-primary italic">
                    “{s.quote}”
                  </blockquote>
                )}
                {s.bullets && (
                  <ul className="mt-5 list-disc space-y-2 pl-5 text-base leading-relaxed text-foreground">
                    {s.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <aside className="mt-12 rounded-xl border border-border bg-secondary p-6">
            <p className="text-xs tracking-[0.2em] text-gold-ink uppercase">Referências</p>
            <ul className="mt-3 space-y-1.5 text-sm text-secondary-foreground">
              {article.references.map((r) => (
                <li key={r}>— {r}</li>
              ))}
            </ul>
            {article.officialSources?.map((source) => (
              <a
                key={source.url}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex items-center gap-1 text-sm text-gold-ink underline"
              >
                {source.label}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
          </aside>

          <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
            Conteúdo informativo, de caráter educativo. Não substitui a análise de um advogado sobre
            o seu caso concreto.
          </p>
        </article>
      </main>

      <SiteFooter />
      <WhatsappFab />
    </div>
  );
}
