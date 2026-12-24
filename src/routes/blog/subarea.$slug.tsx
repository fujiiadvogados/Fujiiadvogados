import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { Page } from "@/components/blog-shell";
import { AreaHero } from "@/components/area-hero";
import { LibraryBrowser } from "@/components/library-browser";
import { LegalConsultation } from "@/components/legal-consultation";
import { OfficialLinks } from "@/components/official-radar";
import { getArea } from "@/lib/blog-meta";
import { getTopic } from "@/lib/library-search";
import { areaShareImage } from "@/lib/areas";
import { breadcrumbJsonLd, pageHead, publicPageHeaders } from "@/lib/seo";
import { publicArticlesWithRetired } from "@/lib/editorial.functions";

export const Route = createFileRoute("/blog/subarea/$slug")({
  loader: async ({ params }) => {
    const topic = getTopic(params.slug);
    if (!topic) throw notFound();
    const area = getArea(topic.area);
    if (!area) throw notFound();
    return { topic, area, articles: await publicArticlesWithRetired() };
  },
  headers: publicPageHeaders,
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Subárea não encontrada | Fujii" }, { name: "robots", content: "noindex" }],
      };
    }
    const { topic, area } = loaderData;
    const path = `/blog/subarea/${topic.slug}`;
    return pageHead({
      title: `${topic.name} | Blog Fujii`,
      description: `Análises, novidades oficiais e legislação sobre ${topic.name.toLowerCase()}, em ${area.name}.`,
      path,
      image: areaShareImage(area.slug),
      jsonLd: [
        breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: area.name, path: `/blog/area/${area.slug}` },
          { name: topic.name, path },
        ]),
      ],
    });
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
        <LibraryBrowser articles={articles} area={area.slug} topic={topic.slug} withLaws={false} />
        <OfficialLinks area={area.slug} />
      </section>
      <LegalConsultation articles={articles} />
    </Page>
  );
}
