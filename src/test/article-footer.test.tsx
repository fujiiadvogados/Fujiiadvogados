import { describe, expect, it } from "vitest";
import { articles } from "@/lib/content";
import { articleSources, OFFICIAL_LINKS, sourceHost } from "@/lib/official-sources";

const OFFICIAL = /(^|\.)(jus\.br|leg\.br|gov\.br)$/;

describe("fontes oficiais no rodapé das análises", () => {
  it("toda análise tem fonte própria, em domínio oficial", () => {
    for (const a of articles) {
      const { links, fromArea } = articleSources(a);
      expect(fromArea, a.slug).toBe(false);
      for (const l of links) expect(new URL(l.url).hostname, a.slug).toMatch(OFFICIAL);
    }
  });
  it("sem fonte cadastrada, mostra a legislação da área", () => {
    expect(articleSources({ area: "saude" })).toEqual({
      links: OFFICIAL_LINKS["saude"],
      fromArea: true,
    });
  });
  it("mostra o domínio sem www", () => {
    expect(sourceHost("https://www.planalto.gov.br/x")).toBe("planalto.gov.br");
  });
});
