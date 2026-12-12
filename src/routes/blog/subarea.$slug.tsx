import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { Page } from "@/components/blog-shell";
import { AreaHero } from "@/components/area-hero";
import { LibraryBrowser } from "@/components/library-browser";
import { LegalConsultation } from "@/components/legal-consultation";
import { AreaRadar, OfficialLinks } from "@/components/official-radar";
import { getArea } from "@/lib/content";
import { getTopic } from "@/lib/library-search";
import { publicArticles } from "@/lib/editorial.functions";

export const Route = createFileRoute("/blog/subarea/$slug")({
  loader: async ({ params }) => {
    const topic = getTopic(params.slug);
    if (!topic) throw notFound();
    const area = getArea(topic.area);
    if (!area) throw notFound();
    return { topic, area, articles: await publicArticles() };
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `${loaderData.topic.name} | Blog Fujii`
      : "Subárea não encontrada | Fujii";
    const description = loaderData
      ? `Análises, novidades oficiais e legislação sobre ${loaderData.topic.name.toLowerCase()}, em ${loaderData.area.name}.`
      : "Biblioteca jurídica Fujii.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Subarea,
});

function Subarea() {
  const { topic, area, articles } = Route.useLoaderData();
  return (
    <Page>
      <AreaHero
        area={area}
        eyebrow={
          <Link to="/blog/area/$slug" params={{ slug: area.slug }} className="hover:underline">
            {area.name}
          </Link>
        }
        title={topic.name}
        description={`Análises do escritório, novidades oficiais e legislação sobre ${topic.name.toLowerCase()}.`}
      />
      <section className="mx-auto max-w-5xl px-5 py-12">
        <LibraryBrowser articles={articles} area={area.slug} topic={topic.slug} />
        <AreaRadar area={area.slug} topic={topic.slug} />
        <OfficialLinks area={area.slug} />
      </section>
      <LegalConsultation articles={articles} />
    </Page>
  );
}
