import { describe, expect, it } from "vitest";
import { AREAS } from "@/lib/areas";
import { searchLaws } from "@/lib/library-search";
import { searchWords } from "@/lib/text";

describe("Imagens das áreas", () => {
  it("cada área tem a sua própria imagem no carrossel", () => {
    const images = AREAS.map((a) => a.image);
    expect(images.every(Boolean)).toBe(true);
    expect(new Set(images).size).toBe(AREAS.length);
  });
});

describe("Leis na pesquisa da biblioteca", () => {
  it("mostra as leis da área escolhida sem busca", () => {
    expect(searchLaws([], "aereo").map((l) => l.label)).toContain(
      "Código Brasileiro de Aeronáutica (Lei 7.565/1986)",
    );
    expect(searchLaws([])).toEqual([]);
  });
  it("acha a lei pelo nome e pelos assuntos da área, sem acento", () => {
    expect(searchLaws(searchWords("consignado"))[0]?.label).toBe(
      "Lei do Crédito Consignado (Lei 10.820/2003)",
    );
    expect(searchLaws(searchWords("bagagem extraviada")).every((l) => l.area === "aereo")).toBe(
      true,
    );
    expect(searchLaws(searchWords("execucao fiscal")).map((l) => l.area)).toContain(
      "execucoes-fiscais",
    );
  });
});
