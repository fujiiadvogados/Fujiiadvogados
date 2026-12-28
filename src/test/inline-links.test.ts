import { describe, expect, it } from "vitest";

import { articles, getArticle } from "@/lib/content";
import { GUIDANCE } from "@/lib/guidance";
import { parseInlineLinks, plainText } from "@/lib/inline-links";
import { getTopic } from "@/lib/library-search";

describe("links internos das análises", () => {
  it("separa texto e link", () => {
    expect(parseInlineLinks("Veja a [análise](/blog/artigo/x).")).toEqual([
      { text: "Veja a " },
      { text: "análise", href: "/blog/artigo/x" },
      { text: "." },
    ]);
    expect(plainText("Veja a [análise](/blog/artigo/x).")).toBe("Veja a análise.");
  });

  it("não aceita endereço de fora do site", () => {
    for (const url of ["https://exemplo.com", "//exemplo.com", "javascript:x"])
      expect(parseInlineLinks(`[a](${url})`)).toEqual([{ text: `[a](${url})` }]);
  });

  it("todo link de análise e de assunto aponta para uma página que existe", () => {
    for (const article of articles) {
      for (const slug of article.topics ?? [])
        expect(getTopic(slug)?.area, `${article.slug}: ${slug}`).toBe(article.area);
      for (const text of article.sections.flatMap((s) => s.paragraphs))
        for (const { href } of parseInlineLinks(text)) {
          if (!href) continue;
          const target = getArticle(href.replace("/blog/artigo/", ""));
          expect(target?.status, `${article.slug}: ${href}`).toBe("publicado");
        }
    }
    for (const g of GUIDANCE)
      if (g.article) expect(getArticle(g.article.slug)?.status, g.slug).toBe("publicado");
  });
});
