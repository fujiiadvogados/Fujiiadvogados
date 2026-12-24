import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { Page } from "@/components/blog-shell";
import { AreaHero } from "@/components/area-hero";
import { LibraryBrowser } from "@/components/library-browser";
import { LegalConsultation } from "@/components/legal-consultation";
import { AreaRadar, OfficialLinks } from "@/components/official-radar";
import { articleInTopic, topics } from "@/lib/library-search";
import { getArea, isActiveArea } from "@/lib/content";
import { publicArticles } from "@/lib/editorial.functions";

export const Route = createFileRoute("/blog/area/$slug")({
  loader: async ({ params }) => {
    const area = getArea(params.slug);
    if (area && !isActiveArea(area.slug)) throw redirect({ to: "/blog" });
    if (!area) throw notFound();
    return { area, articles: await publicArticles() };
  },
  head: ({ loaderData }) => {
    const t = loaderData
      ? `${loaderData.area.name} — Biblioteca Jurídica Fujii`
      : "Área não encontrada";
    const d = loaderData?.area.description ?? "";
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: AreaPage,
});

function AreaPage() {
  const { area, articles } = Route.useLoaderData();
  const areaTopics = topics.filter((t) => t.area === area.slug);
  return (
    <Page>
      <AreaHero area={area} eyebrow="Área" title={area.name} description={area.description} />
      <section className="mx-auto max-w-5xl px-5 pt-12 pb-12">
        <h2 className="text-3xl text-ink">Subáreas</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {areaTopics.map((t) => {
            const count = articles.filter((a) => articleInTopic(a, t)).length;
            return (
              <Link
                key={t.slug}
                to="/blog/subarea/$slug"
                params={{ slug: t.slug }}
                className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>
                  <span className="block text-ink group-hover:text-gold-deep">{t.name}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {count
                      ? `${count} ${count === 1 ? "análise" : "análises"}`
                      : "Novidades oficiais e legislação"}
                  </span>
                </span>
                <ArrowUpRight aria-hidden className="size-4 shrink-0 text-gold-deep" />
              </Link>
            );
          })}
        </div>
        <AreaRadar area={area.slug} />
        <div className="mt-12">
          <LibraryBrowser articles={articles} area={area.slug} />
        </div>
        <OfficialLinks area={area.slug} />
      </section>
      <LegalConsultation articles={articles} />
    </Page>
  );
}
