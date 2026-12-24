import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

import { getArea } from "@/lib/blog-meta";
import { visibleArticles } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Meio-dia UTC: a data não muda de dia no fuso de Cuiabá. */
const rssDate = (date: string) => new Date(`${date}T12:00:00Z`).toUTCString();

export const Route = createFileRoute("/blog/rss.xml")({
  server: {
    handlers: {
      GET: async () => {
        const items = visibleArticles(false, undefined, true).map((article) => {
          const url = absoluteUrl(`/blog/artigo/${article.slug}`);
          return [
            "    <item>",
            `      <title>${escapeXml(article.title)}</title>`,
            `      <link>${url}</link>`,
            `      <guid isPermaLink="true">${url}</guid>`,
            `      <pubDate>${rssDate(article.date)}</pubDate>`,
            `      <category>${escapeXml(getArea(article.area)?.name ?? article.area)}</category>`,
            `      <description>${escapeXml(article.excerpt)}</description>`,
            "    </item>",
          ].join("\n");
        });

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
          "  <channel>",
          "    <title>Biblioteca Jurídica Fujii</title>",
          `    <link>${absoluteUrl("/blog")}</link>`,
          "    <description>Análises jurídicas da Fujii Advocacia &amp; Consultoria Jurídica.</description>",
          "    <language>pt-BR</language>",
          `    <atom:link href="${absoluteUrl("/blog/rss.xml")}" rel="self" type="application/rss+xml"/>`,
          ...items,
          "  </channel>",
          "</rss>",
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/rss+xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
