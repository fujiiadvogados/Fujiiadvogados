import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Page } from "@/components/blog-shell";
import { formatDate, getArea } from "@/lib/content";

import { publicArticles } from "@/lib/editorial.functions";

export const Route = createFileRoute("/blog/artigo/$slug")({
  loader: async ({ params }) => {
    const article = (await publicArticles()).find(a => a.slug === params.slug);
    if (!article) throw notFound();
    const area = getArea(article.area);
    if (!area) throw notFound();
    return { article, area };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.article.title} | Fujii` : "Artigo não encontrado";
    const d = loaderData?.article.excerpt ?? "";
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: ArticlePage,
});

function ArticlePage() {
  const { article, area } = Route.useLoaderData();
  return (
    <Page>
      <article className="mx-auto max-w-3xl px-5 pt-14">
        <Link to="/blog/area/$slug" params={{ slug: area.slug }} className="eyebrow">{area.name} · {article.type}</Link>
        <h1 className="mt-5 text-4xl md:text-6xl leading-[1.05] text-ink">{article.title}</h1>
        <p className="mt-6 text-xl text-muted-foreground font-display italic">{article.excerpt}</p>
        <p className="mt-6 text-xs text-muted-foreground">Redação Fujii · {formatDate(article.date)} · {article.readMinutes} min</p>
        {article.unreviewed && <p className="mt-6 border-l-2 border-gold bg-secondary p-4 text-sm text-secondary-foreground">Publicado sem revisão do advogado. Conteúdo informativo; confira a fonte oficial antes de usar.</p>}
        <div className="gold-rule mt-8" />

        <div className="prose-legal mt-4 text-foreground">
          {article.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
              {s.quote && <blockquote>“{s.quote}”</blockquote>}
              {s.bullets && <ul>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
            </section>
          ))}
        </div>

        <aside className="mt-12 border border-border bg-secondary p-6">
          <p className="eyebrow">Referências</p>
          <ul className="mt-3 space-y-1.5 text-sm text-secondary-foreground">
            {article.references.map((r) => <li key={r}>— {r}</li>)}
          </ul>
          {article.officialSources?.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="block mt-3 text-sm underline text-gold-deep">{source.label} ↗</a>)}
        </aside>
      </article>
    </Page>
  );
}
