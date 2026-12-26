import { createFileRoute, Link } from "@tanstack/react-router";
import { ArticleCard, Page } from "@/components/blog-shell";
import { LegalConsultation } from "@/components/legal-consultation";
import { AreaLatest, RadarPanel, RadarStatus } from "@/components/official-radar";
import { ArrowRight, LibraryBig, Search } from "lucide-react";
import { areaIcon } from "@/lib/area-icons";
import { blogAreas, formatDate, getArea } from "@/lib/blog-meta";

import { breadcrumbJsonLd, pageHead, publicPageHeaders, withFeed } from "@/lib/seo";
import { publicArticlesWithRetired } from "@/lib/editorial.functions";

export const Route = createFileRoute("/blog/")({
  loader: () => publicArticlesWithRetired(),
  headers: publicPageHeaders,
  head: () =>
    withFeed(pageHead({
      title: "Biblioteca Jurídica Fujii — Análises, jurisprudência e teses",
      description:
        "Análises jurídicas da Fujii Advocacia: fundamentação legal, jurisprudência, controvérsias e consequências práticas em nove áreas do Direito.",
      path: "/blog",
      jsonLd: [breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Blog", path: "/blog" }])],
    })),
  component: Index,
});

/*
 * O quadro da biblioteca fecha a grade de áreas: ocupa as colunas que sobram na última linha (2 no
 * tablet, 4 no computador), para não ficar espaço vago se o número de áreas mudar.
 */
const LIBRARY_SPAN = [
  ["sm:col-span-2", "sm:col-span-1"][blogAreas.length % 2],
  ["lg:col-span-4", "lg:col-span-3", "lg:col-span-2", "lg:col-span-1"][blogAreas.length % 4],
].join(" ");

function Index() {
  const articles = Route.useLoaderData();
  const featured = articles[0];
  const side = articles.slice(1, 4);
  const feed = articles.slice(1);
  return (
    <Page>
      <div className="border-b border-border bg-secondary">
        <p className="mx-auto max-w-6xl px-5 py-2 text-xs text-secondary-foreground">
          <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle" />
          <RadarStatus fallback={`${articles.length} análises aprovadas`} /> · {articles.length} análises do escritório
        </p>
      </div>
      <section className="mx-auto max-w-6xl px-5 pt-14 pb-12 text-center">
        <p className="eyebrow">Biblioteca Jurídica</p>
        <h1 className="mx-auto mt-5 max-w-3xl text-5xl md:text-7xl leading-[1.02] text-ink">
          Biblioteca Jurídica <em className="text-gold-gradient">Fujii</em>
        </h1>
        <div className="gold-rule mx-auto mt-8 w-24" />
        <p className="mx-auto mt-6 max-w-xl text-muted-foreground">
          Fundamentação legal, jurisprudência, controvérsias e consequências práticas. Um acervo construído para permanecer útil ao longo dos anos.
        </p>
        <form action="/blog/biblioteca" method="get" role="search" className="mx-auto mt-10 flex max-w-2xl items-center gap-2 rounded-full border border-border bg-card p-2 pl-5 shadow-sm focus-within:ring-2 focus-within:ring-ring">
          <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          <label htmlFor="busca-blog" className="sr-only">Pesquisar na biblioteca</label>
          <input id="busca-blog" name="q" type="search" placeholder="Ex.: plano de saúde, ICMS, aposentadoria…" className="w-full min-w-0 text-ellipsis bg-transparent py-2 text-left outline-none" />
          <button type="submit" className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground hover:opacity-90">Pesquisar</button>
        </form>
      </section>

      <RadarPanel />
      <div className="mt-16" />
      {!articles.length && <p className="max-w-6xl mx-auto px-5 pb-8 text-muted-foreground">As análises das nove áreas estão em revisão editorial antes da publicação.</p>}
      <section className="mx-auto max-w-6xl space-y-6 px-5">
        {featured && <ArticleCard article={featured} large />}
        {/* No tablet são 2 colunas; o terceiro cartão ocupa a linha inteira em vez de sobrar sozinho */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 md:max-lg:[&>:nth-child(3)]:col-span-2">
          {side.map((a) => <ArticleCard key={a.slug} article={a} />)}
        </div>
      </section>

      <div className="mt-16"><LegalConsultation articles={articles} /></div>
      <section className="mx-auto mt-16 max-w-6xl px-5">
        <p className="eyebrow">Publicações</p>
        <h2 className="mt-3 text-4xl text-ink">Últimas análises do escritório</h2>
        <div className="mt-8 divide-y divide-border border-y border-border">
          {feed.map((a) => (
            <Link key={a.slug} to="/blog/artigo/$slug" params={{ slug: a.slug }} className="group grid gap-1 py-6 md:grid-cols-[13rem_1fr] md:gap-8">
              <time className="text-xs uppercase tracking-[0.1em] text-muted-foreground">{formatDate(a.date)}</time>
              <div>
                <span className="eyebrow">{getArea(a.area)?.name} · {a.type}</span>
                <h3 className="mt-2 text-2xl text-ink group-hover:text-gold-deep">{a.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{a.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-6xl px-5">
        <p className="eyebrow">Áreas de atuação</p>
        <h2 className="mt-3 text-4xl text-ink">Áreas analisadas</h2>
        <div className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4 border border-border">
          {blogAreas.map((a) => {
            const Icon = areaIcon(a.slug);
            return (
            <Link key={a.slug} to="/blog/area/$slug" params={{ slug: a.slug }} className="group row-span-4 grid grid-rows-subgrid gap-y-0 bg-background p-6 hover:bg-secondary transition-colors">
              <span className="grid size-11 place-items-center rounded-xl border border-gold/40 text-gold-deep"><Icon aria-hidden className="size-5" /></span>
              <h3 className="mt-2 text-2xl text-ink group-hover:text-gold-deep">{a.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{a.description}</p>
              <AreaLatest area={a.slug} />
            </Link>
            );
          })}
          <Link to="/blog/biblioteca" className={`group flex flex-col bg-primary p-6 text-primary-foreground transition-colors hover:bg-primary/90 sm:row-span-4 ${LIBRARY_SPAN}`}>
            <span className="grid size-11 place-items-center rounded-xl border border-gold/50 text-gold"><LibraryBig aria-hidden className="size-5" /></span>
            <h3 className="mt-2 text-2xl">Biblioteca completa</h3>
            <p className="mt-2 text-sm text-primary-foreground/80">Todas as áreas e subáreas em um só lugar, com pesquisa por assunto.</p>
            <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium text-[var(--hero-eyebrow)]">
              Abrir a biblioteca
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
            </span>
          </Link>
        </div>
      </section>
    </Page>
  );
}
