import { describe, expect, it } from "vitest";

import { AREAS } from "@/lib/areas";
import { visibleArticles } from "@/lib/content";
import { GUIDANCE, PROFILES } from "@/lib/guidance";

describe("páginas de orientação", () => {
  it("cobrem as áreas do site na mesma ordem, com endereços únicos", () => {
    expect([...new Set(GUIDANCE.map((g) => g.area))]).toEqual(AREAS.map((a) => a.slug));
    for (const p of PROFILES) expect(GUIDANCE.some((g) => g.profile === p.value)).toBe(true);
    expect(new Set(GUIDANCE.map((g) => g.slug)).size).toBe(GUIDANCE.length);
  });

  it("apontam para análises publicadas da mesma área", () => {
    const articles = visibleArticles(false, "2026-12-29");
    for (const g of GUIDANCE) {
      if (!g.article) continue;
      expect(articles.find((a) => a.slug === g.article?.slug)?.area).toBe(g.area);
    }
    const linked = GUIDANCE.flatMap((g) => g.linkedFrom ?? []);
    expect(new Set(linked).size).toBe(linked.length);
    for (const slug of linked) expect(articles.map((a) => a.slug)).toContain(slug);
  });

  it("têm fonte oficial em https e textos no tamanho que o Google mostra", () => {
    for (const g of GUIDANCE) {
      expect(g.sources.length).toBeGreaterThan(0);
      for (const s of g.sources) expect(s.url).toMatch(/^https:\/\/[^/]+\.(gov|leg|jus)\.br\//);
      expect(g.seoTitle.length).toBeLessThanOrEqual(60);
      expect(g.description.length).toBeLessThanOrEqual(160);
    }
  });

  it("não usam promessa de resultado, preço nem apelo de urgência (Provimento 205/2021)", () => {
    const banned =
      /garantimos|garantia de (êxito|resultado)|causa ganha|honorári|gratuit|gr[áa]tis|chances de|não perca|agora mesmo|especialista|melhor advogado/i;
    for (const g of GUIDANCE) expect(JSON.stringify(g)).not.toMatch(banned);
  });
});
