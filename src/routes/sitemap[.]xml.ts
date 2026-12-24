import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { AREAS } from "@/lib/areas";
import { lastRevisionDate, visibleArticles } from "@/lib/content";

const BASE_URL = "https://fujiiadvogados.com.br";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
  lastmod?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/areas", changefreq: "weekly", priority: "0.9" },
          { path: "/quem-somos", changefreq: "monthly", priority: "0.8" },
          { path: "/etica", changefreq: "monthly", priority: "0.7" },
          { path: "/blog", changefreq: "weekly", priority: "0.7" },
          ...AREAS.map((area) => ({
            path: `/areas/${area.slug}`,
            changefreq: "monthly" as const,
            priority: "0.8",
          })),
          // Só artigos publicados (rascunhos nunca entram no sitemap).
          ...visibleArticles(false, undefined, true).map((article) => ({
            path: `/blog/artigo/${article.slug}`,
            changefreq: "monthly" as const,
            priority: "0.6",
            lastmod: lastRevisionDate(article) ?? article.date,
          })),
        ];

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
