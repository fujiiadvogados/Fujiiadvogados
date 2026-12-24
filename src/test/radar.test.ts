import { describe, expect, it } from "vitest";
import {
  classifyAreas,
  radarForArea,
  radarMatchesKind,
  searchRadar,
  type RadarItem,
} from "@/lib/radar";
import { parseFeed } from "@/lib/radar.server";
import { isOfficialHost } from "@/lib/radar-sources";
import { searchWords } from "@/lib/text";

describe("Radar oficial", () => {
  it("classifies by area keywords without accents", () => {
    expect(classifyAreas("ANS amplia cobertura de planos de saúde")).toContain("saude");
    expect(classifyAreas("STJ decide sobre ICMS na base do PIS/Cofins")).toContain("tributario");
    expect(classifyAreas("INSS muda regras de aposentadoria")).toContain("previdenciario");
    expect(classifyAreas("PGFN abre transação para dívida ativa")).toContain("execucoes-fiscais");
    expect(classifyAreas("Banco Central limita juros do rotativo do cartão de crédito")).toContain(
      "bancario",
    );
    expect(classifyAreas("Anac muda regras de bagagem em voos nacionais")).toContain("aereo");
    expect(classifyAreas("Plano Safra amplia crédito rural para produtor rural")).toContain(
      "agronegocio",
    );
    expect(classifyAreas("Incra conclui regularização fundiária")).toContain("agrario");
    expect(classifyAreas("Procon multa banco por cobrança indevida ao consumidor")).toContain(
      "consumidor",
    );
  });
  it("requires whole words for short terms", () => {
    expect(classifyAreas("Transparência e ansiedade")).not.toContain("saude");
    expect(classifyAreas("Cartão de crédito")).not.toContain("agrario");
  });
  it("accepts only official domains", () => {
    expect(isOfficialHost("noticias.stf.jus.br")).toBe(true);
    expect(isOfficialHost("www.gov.br")).toBe(true);
    expect(isOfficialHost("www12.senado.leg.br")).toBe(true);
    expect(isOfficialHost("jus.br.example.com")).toBe(false);
  });
  it("parses RSS and keeps only official https links", () => {
    const xml = `<?xml version="1.0"?><rss><channel>
      <item><title>ANS atualiza rol de procedimentos</title><link>https://www.gov.br/ans/noticia</link><pubDate>Fri, 11 Dec 2026 10:00:00 GMT</pubDate></item>
      <item><title>Fora</title><link>https://exemplo.com/x</link></item>
      <item><title>Sem https</title><link>http://www.gov.br/x</link></item>
    </channel></rss>`;
    const items = parseFeed(xml, "Teste");
    expect(items).toHaveLength(1);
    expect(items[0]?.areas).toContain("saude");
  });
  it("parses Atom feeds", () => {
    const xml = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Tese sobre execução fiscal</title><link rel="alternate" href="https://noticias.stf.jus.br/a"/><updated>2026-12-10T00:00:00Z</updated></entry></feed>`;
    expect(parseFeed(xml, "STF")[0]?.areas).toContain("execucoes-fiscais");
  });
  it("filters and searches by area", () => {
    const items: RadarItem[] = [
      {
        title: "Planos de saúde: novo reajuste",
        url: "https://a.gov.br/1",
        date: "2026-12-01",
        source: "ANS",
        areas: ["saude"],
      },
      {
        title: "ICMS",
        url: "https://a.gov.br/2",
        date: "2026-12-02",
        source: "STF",
        areas: ["tributario"],
      },
    ];
    expect(radarForArea(items, "saude")).toHaveLength(1);
    expect(radarForArea(items)[0]?.title).toBe("ICMS");
    expect(searchRadar(items, searchWords("plano de saude"))).toHaveLength(1);
  });
  it("ignores loose mentions in the summary and ambiguous words", () => {
    expect(classifyAreas("Governo confirma atrações para a posse de Lula")).toEqual([]);
    expect(classifyAreas("Banco de dados do governo sai do ar")).not.toContain("bancario");
    expect(classifyAreas("Rodoviária do Rio prevê 860 mil passageiros")).not.toContain("aereo");
    expect(
      classifyAreas("Mega-Sena sorteia prêmio", "aposta pode ser feita na zona rural"),
    ).toEqual([]);
    expect(
      classifyAreas("Informativo n. 913", "Direito tributário. ICMS. Base de cálculo."),
    ).toContain("tributario");
  });
  it("marks court feeds as jurisprudence and applies the type filter", () => {
    const xml = `<rss><channel><item><title>Informativo 913</title><link>https://ww2.stj.jus.br/i?n=913</link></item></channel></rss>`;
    const [item] = parseFeed(xml, "STJ", "Jurisprudência");
    expect(item?.kind).toBe("Jurisprudência");
    expect(radarMatchesKind(item!, "Jurisprudência")).toBe(true);
    expect(radarMatchesKind(item!, "Tese")).toBe(false);
    const news = parseFeed(xml, "Senado")[0]!;
    expect(radarMatchesKind(news, "")).toBe(true);
    expect(radarMatchesKind(news, "Jurisprudência")).toBe(false);
    expect(radarMatchesKind(news, "Análise")).toBe(false);
  });
});
