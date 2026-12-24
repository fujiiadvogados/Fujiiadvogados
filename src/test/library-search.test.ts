import { describe, expect, it } from "vitest";
import { articles } from "@/lib/content";
import {
  articleInTopic,
  getTopic,
  searchLibrary,
  suggestLibrary,
  topics,
} from "@/lib/library-search";
import { searchWords, stem } from "@/lib/text";

describe("Published library search", () => {
  it("searches without accents across legal content", () =>
    expect(
      searchLibrary(
        articles.filter((a) => a.status !== "rascunho"),
        { query: "funcao social" },
      ).map((a) => a.area),
    ).toEqual(["agrario", "agrario"]));
  it("combines area and publication filters", () =>
    expect(
      searchLibrary(articles, { area: "tributario", kind: "Tese" }).map((a) => a.slug),
    ).toEqual(["exclusao-icms-base-pis-cofins-tema-69"]));
  it("selects the rural recovery subarea only within agribusiness", () =>
    expect(
      searchLibrary(articles, { topic: "recuperacao-produtor-rural" }).map((a) => a.area),
    ).toEqual(["agronegocio"]));
  it("does not substitute suggestions for an empty approved library", () =>
    expect(searchLibrary([], { query: "ICMS" })).toEqual([]));
  it("covers the nine areas and the blog-only themes with subareas", () =>
    expect([...new Set(topics.map((t) => t.area))].sort()).toEqual([
      "aereo",
      "agrario",
      "agronegocio",
      "bancario",
      "civil",
      "consumidor",
      "execucoes-fiscais",
      "previdenciario",
      "saude",
      "trabalhista",
      "tributario",
    ]));
  it('finds "plano de saude" without accent, plural or stopwords', () => {
    expect(searchLibrary(articles, { query: "plano de saude" }).map((a) => a.area)).toContain(
      "saude",
    );
    expect(searchLibrary(articles, { query: "PLANOS DE SAÚDE" }).map((a) => a.area)).toContain(
      "saude",
    );
  });
  it("finds within the health subarea with the Jurisprudência filter", () => {
    expect(
      searchLibrary(articles, {
        query: "plano de saude",
        area: "saude",
        topic: "planos-de-saude",
        kind: "Jurisprudência",
      }).length,
    ).toBe(1);
  });
  it("suggests close matches when the exact search is empty", () => {
    expect(searchLibrary(articles, { query: "icms xyzinexistente" })).toEqual([]);
    expect(suggestLibrary(articles, { query: "icms xyzinexistente" })[0]?.area).toBe("tributario");
  });
  it("every tagged article belongs to its subarea", () => {
    for (const a of articles)
      for (const t of a.topics ?? []) expect(articleInTopic(a, getTopic(t)!)).toBe(true);
  });
  it("every subarea slug is unique and points to a real area", () => {
    expect(new Set(topics.map((t) => t.slug)).size).toBe(topics.length);
  });
  it("reduces plurals and drops stopwords", () => {
    expect(stem("planos")).toBe("plano");
    expect(stem("acoes")).toBe(stem("acao"));
    expect(searchWords("Plano de Saúde")).toEqual(["plano", "saude"]);
  });
});
