import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Page } from "@/components/blog-shell";
import { LibraryBrowser } from "@/components/library-browser";
import { LegalConsultation } from "@/components/legal-consultation";
import { topics } from "@/lib/library-search";
import { getArea } from "@/lib/content";

import { publicArticles } from "@/lib/editorial.functions";

export const Route = createFileRoute("/blog/area/$slug")({
  loader: async ({ params }) => {
    const area = getArea(params.slug);
    if (!area) throw notFound();
    return { area, articles: await publicArticles() };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.area.name} — Biblioteca Jurídica Fujii` : "Área não encontrada";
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
  return (
    <Page>
      <section className="mx-auto max-w-4xl px-5 pt-16 pb-10">
        <p className="eyebrow">Área</p>
        <h1 className="mt-4 text-5xl md:text-6xl text-ink">{area.name}</h1>
        <div className="gold-rule mt-6 w-20" />
        <p className="mt-6 text-lg text-muted-foreground">{area.description}</p>
      </section>
      <section className="mx-auto max-w-4xl px-5 pb-12">
        <h2 className="text-3xl">Subáreas</h2>
        <div className="my-6 grid gap-4 sm:grid-cols-2">{topics.filter(t=>t.area===area.slug).map(t=><Link key={t.slug} to="/blog/subarea/$slug" params={{slug:t.slug}} className="border-t border-border py-4 text-gold-deep">{t.name} ↗</Link>)}</div>
        <LibraryBrowser articles={articles} area={area.slug}/>
      </section>
      <LegalConsultation articles={articles}/>
    </Page>
  );
}
