import { Link } from "@tanstack/react-router";

import { ArticleCard } from "@/components/blog-shell";
import type { Article } from "@/lib/blog-meta";

/** Seção da página inicial que leva à Biblioteca Jurídica (blog). */
export function HomeLibrary({ latest }: { latest: Article[] }) {
  return (
    <section aria-labelledby="home-biblioteca" className="border-t border-border py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[80rem] px-[5vw] sm:px-8 xl:px-12">
        <h2 id="home-biblioteca" className="text-3xl text-primary sm:text-4xl">
          Biblioteca jurídica
        </h2>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Análises do escritório sobre legislação e jurisprudência.
        </p>

        {latest.length > 0 && (
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {latest.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        )}

        <Link
          to="/blog"
          className="mt-8 inline-flex min-h-11 items-center text-sm text-gold-ink underline underline-offset-4"
        >
          Todas as análises
        </Link>
      </div>
    </section>
  );
}
