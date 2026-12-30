import { describe, expect, it, vi } from "vitest";
import {
  classifyAreas,
  radarForArea,
  radarMatchesKind,
  radarRefetchDelay,
  searchRadar,
  silentSources,
  type RadarItem,
} from "@/lib/radar";
import { mergeSameNews, normalizeDate, parseFeed, readRadar } from "@/lib/radar.server";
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
  it("lê as datas em português das notícias do STJ", () => {
    expect(normalizeDate("Sex, dez 25 2026 06:50:00")).toBe("2026-12-25T06:50:00-03:00");
    expect(normalizeDate("Fri, 11 Dec 2026 10:00:00 GMT")).toBe("Fri, 11 Dec 2026 10:00:00 GMT");
    expect(normalizeDate("sem data")).toBe("sem data");
  });
  it("mostra a ementa das normas do Banco Central e corrige o link", () => {
    const xml = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title type="text">BC - Resolução CMN N° 5.361 de 23/12/2026</title><updated>2026-12-24T13:15:50-03:00</updated><link rel="alternate" href="https://www.bcb.gov.br//estabilidadefinanceira/exibenormativo?tipo=X&amp;numero=5361"/><content type="html"> Altera a Resolução CMN nº 4.842. </content></entry></feed>`;
    const [item] = parseFeed(xml, "Banco Central", "Notícia", {
      areas: ["bancario"],
      titleWithSummary: true,
    });
    expect(item?.title).toContain("5.361 de 23/12/2026: Altera a Resolução CMN nº 4.842.");
    expect(item?.url).toBe(
      "https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=X&numero=5361",
    );
    expect(item?.areas).toContain("bancario");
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
  it("mostra uma vez a notícia publicada por duas fontes, com as áreas das duas", () => {
    const item = (title: string, source: string, date: string, area: "saude" | "consumidor") => ({
      title,
      source,
      date,
      areas: [area],
      url: `https://www.camara.leg.br/${source}/${date}`,
    });
    const merged = mergeSameNews([
      item("SUS deverá distribuir cordão", "Câmara", "2026-12-30", "saude"),
      item("SUS deverá distribuir  Cordão.", "Senado", "2026-12-29", "consumidor"),
      item("Informativo n. 914", "STJ", "2026-12-20", "saude"),
      item("Informativo n. 913", "STJ", "2026-12-13", "saude"),
      item("SUS deverá distribuir cordão", "Senado", "2026-11-01", "saude"),
    ]);
    expect(merged.map((i) => i.date)).toEqual([
      "2026-12-30",
      "2026-12-20",
      "2026-12-13",
      "2026-11-01",
    ]);
    expect(merged[0]?.areas).toEqual(["saude", "consumidor"]);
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

describe("Radar a cada 30 minutos", () => {
  const now = Date.parse("2026-12-26T18:00:00Z");
  it("espera o que falta para 30 min quando a leitura é recente", () => {
    expect(radarRefetchDelay("2026-12-26T17:50:00Z", 1, now)).toBe(20 * 60_000);
    expect(radarRefetchDelay("2026-12-26T17:30:01Z", 1, now)).toBe(20_000);
  });
  it("pede de novo logo quando a leitura passou de 30 min, sem insistir para sempre", () => {
    expect(radarRefetchDelay("2026-12-26T10:00:00Z", 1, now)).toBe(20_000);
    expect(radarRefetchDelay("2026-12-26T10:00:00Z", 9, now)).toBe(5 * 60_000);
    expect(radarRefetchDelay(undefined, 1, now)).toBe(20_000);
  });
  it("informa só as instituições que não responderam a nenhum pedido", () => {
    const camara = "https://www.camara.leg.br/noticias/rss/dinamico/";
    const senado = { source: "https://www12.senado.leg.br/noticias/rss", ok: true, count: 1 };
    const falha = { source: `${camara}SAUDE`, ok: false, count: 0 };
    expect(silentSources([falha, senado])).toEqual(["Câmara dos Deputados"]);
    expect(silentSources([falha, { source: `${camara}ECONOMIA`, ok: true, count: 2 }])).toEqual([]);
  });
  it("desiste de um domínio sem resposta e mantém as outras fontes", async () => {
    const calls: string[] = [];
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", async (url: string) => {
      calls.push(url);
      if (url.includes("camara.leg.br")) throw new DOMException("timeout", "TimeoutError");
      return new Response(
        `<rss><channel><item><title>Título</title><link>https://www.stj.jus.br/${calls.length}</link></item></channel></rss>`,
      );
    });
    const radar = await readRadar(true);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    expect(calls.filter((u) => u.includes("camara.leg.br"))).toHaveLength(3);
    expect(radar.items.length).toBeGreaterThan(0);
    expect(silentSources(radar.sources)).toEqual(["Câmara dos Deputados"]);
  });
});
