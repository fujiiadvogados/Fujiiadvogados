import { Link } from "@tanstack/react-router";
import { ArrowRight, Radio, Search } from "lucide-react";

import { ArticleCard } from "@/components/blog-shell";
import { areaIcon } from "@/lib/area-icons";
import { areas, type Article } from "@/lib/blog-meta";

/** Seção da página inicial que leva à Biblioteca Jurídica (blog). */
export function HomeLibrary({ latest }: { latest: Article[] }) {
  return (
    <section aria-labelledby="home-biblioteca" className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[80rem] px-[5vw] sm:px-8 xl:px-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-end">
          <div>
            <p className="text-xs tracking-[0.28em] text-muted-foreground uppercase">
              Biblioteca jurídica
            </p>
            <h2 id="home-biblioteca" className="mt-3 text-3xl text-primary sm:text-4xl">
              Análises e novidades do Direito
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Análises revisadas pelo escritório e um radar atualizado automaticamente com
              publicações oficiais do STJ, do Congresso e da Agência Brasil.
            </p>
          </div>
          <form
            action="/blog/biblioteca"
            method="get"
            role="search"
            className="flex items-center gap-2 rounded-full border border-border bg-card p-2 pl-5 shadow-sm focus-within:ring-2 focus-within:ring-ring"
          >
            <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
            <label htmlFor="busca-home" className="sr-only">
              Pesquisar na biblioteca jurídica
            </label>
            <input
              id="busca-home"
              name="q"
              type="search"
              placeholder="Ex.: plano de saúde, ICMS, aposentadoria…"
              className="w-full min-w-0 text-ellipsis bg-transparent py-2 outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground transition-opacity hover:opacity-90"
            >
              Pesquisar
            </button>
          </form>
        </div>

        <nav
          aria-label="Áreas da biblioteca"
          className="mt-8 scroll-hint flex gap-2 pb-2 md:flex-wrap"
        >
          {areas.map((a) => {
            const Icon = areaIcon(a.slug);
            return (
              <Link
                key={a.slug}
                to="/blog/area/$slug"
                params={{ slug: a.slug }}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground transition-colors hover:border-gold/60 hover:text-gold-ink"
              >
                <Icon aria-hidden className="size-4" />
                {a.short}
              </Link>
            );
          })}
        </nav>

        {latest.length > 0 && (
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {latest.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            to="/blog"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 text-xs tracking-[0.14em] text-primary-foreground uppercase transition-opacity hover:opacity-90"
          >
            Acessar a biblioteca
            <ArrowRight aria-hidden className="size-3.5" />
          </Link>
          <Link
            to="/blog"
            hash="radar-oficial"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/60 px-6 text-xs tracking-[0.14em] text-primary uppercase transition-colors hover:bg-secondary"
          >
            <Radio aria-hidden className="size-3.5" />
            Radar jurídico
          </Link>
        </div>
      </div>
    </section>
  );
}
