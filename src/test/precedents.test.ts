import { describe, expect, it } from "vitest";

import { blogAreas } from "@/lib/blog-meta";
import { getTopic } from "@/lib/library-search";
import { precedentMatchesKind, precedents, searchPrecedents } from "@/lib/precedents";
import { searchWords } from "@/lib/text";

describe("catálogo de precedentes", () => {
  it("cobre as 9 áreas e os temas só do blog com pelo menos 2 itens cada", () => {
    for (const a of blogAreas) {
      expect(
        precedents.filter((p) => p.areas.includes(a.slug)).length,
        a.slug,
      ).toBeGreaterThanOrEqual(2);
    }
  });

  it("usa só áreas do blog, subáreas da área principal e links oficiais", () => {
    const slugs = new Set(blogAreas.map((a) => a.slug));
    const ids = new Set<string>();
    for (const p of precedents) {
      expect(ids.has(p.id), p.id).toBe(false);
      ids.add(p.id);
      p.areas.forEach((a) => expect(slugs.has(a), `${p.id} ${a}`).toBe(true));
      if (p.topic) expect(getTopic(p.topic)?.area, p.id).toBe(p.areas[0]);
      expect(p.url).toMatch(/^https:\/\/(processo\.stj|portal\.stf)\.jus\.br\//);
      expect(p.text.length).toBeGreaterThan(30);
    }
  });

  it("filtra por área, subárea, tipo e palavras", () => {
    expect(searchPrecedents({ words: [], area: "aereo" }).map((p) => p.id)).toEqual([
      "stf-tema-210",
      "stf-tema-1240",
    ]);
    expect(
      searchPrecedents({ words: [], area: "saude", topic: "sus-e-medicamentos" }).map((p) => p.id),
    ).toEqual(["stf-sv-61"]);
    expect(
      searchPrecedents({ words: searchWords("plano de saúde carência") }).map((p) => p.id),
    ).toEqual(["stj-sumula-597"]);
    expect(
      searchPrecedents({ words: searchWords("ICMS"), area: "tributario" }).length,
    ).toBeGreaterThanOrEqual(3);
    expect(
      searchPrecedents({ words: [], area: "bancario", kind: "Tese" }).map((p) => p.id),
    ).toEqual(["stj-tema-929"]);
    expect(
      searchPrecedents({
        words: searchWords("acordos convenções"),
        area: "trabalhista",
      }).map((p) => p.id),
    ).toContain("stf-tema-1046");
    expect(
      searchPrecedents({ words: [], area: "civil", topic: "personalidade-e-sucessao" }).length,
    ).toBe(3);
  });

  it("vinculantes primeiro e tipo Análise não mostra precedentes", () => {
    const list = searchPrecedents({ words: [], area: "tributario" });
    expect(list[0]?.kind).toBe("Súmula vinculante");
    expect(precedents.some((p) => precedentMatchesKind(p, "Análise"))).toBe(false);
    expect(precedents.every((p) => precedentMatchesKind(p, "Jurisprudência"))).toBe(true);
  });
});
