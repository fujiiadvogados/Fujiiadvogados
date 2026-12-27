import { describe, expect, it } from "vitest";
import { lawAreas, searchNewLaws } from "@/lib/laws";
import { lawBoards, parseBoard } from "@/lib/laws.server";

const URL_DECRETOS =
  "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/_decretos2026.htm";
const URL_MPS = "https://www.planalto.gov.br/ccivil_03/mpv/quadro/_quadro2023-2026.htm";

const row = (href: string, name: string, summary: string, status = "") =>
  `<tr> <td width="40%"><font><a href="${href}">${name}</a></font><br>Publicado no DOU</td>
   <td><span>${summary}</span></td>${status ? `<td><font>${status}</font></td>` : ""}</tr>`;

describe("leis e decretos do Planalto", () => {
  it("lê número, data, ementa e link do quadro", () => {
    const [law] = parseBoard(
      `<table><tr><td>Nº do Decreto</td><td>Ementa</td></tr>${row("d13219.htm", "Decreto nº 13.219, de 23.12.2026", "Dispõe sobre o valor do salário mínimo.")}`,
      "Decreto",
      URL_DECRETOS,
    );
    expect(law).toMatchObject({
      name: "Decreto nº 13.219, de 23.12.2026",
      date: "2026-12-23",
      summary: "Dispõe sobre o valor do salário mínimo.",
      url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13219.htm",
      areas: ["trabalhista", "previdenciario"],
    });
  });

  it("corrige número digitado errado e aceita dia 1º", () => {
    const [law] = parseBoard(
      row("d13212.htm", "Decreto nº 13.2112, de 1º.12.2026", "Regulamenta o ICMS."),
      "Decreto",
      URL_DECRETOS,
    );
    expect(law?.name).toBe("Decreto nº 13.212, de 1º.12.2026");
    expect(law?.date).toBe("2026-12-01");
  });

  it("mostra só as medidas provisórias em tramitação", () => {
    const html =
      row("../../a/mpv1.htm", "Medida Provisória nº 1.399, de 4.11.2026", "X", "Em Tramitação") +
      row("../../a/mpv2.htm", "Medida Provisória nº 1.300, de 4.1.2026", "Y", "Convertida");
    expect(parseBoard(html, "Medida provisória", URL_MPS).map((l) => l.summary)).toEqual(["X"]);
  });

  it("separa por área e deixa fora atos sem interesse para o leitor", () => {
    expect(lawAreas("Altera a Lei nº 8.213, sobre a Previdência Social.")).toContain(
      "previdenciario",
    );
    expect(lawAreas("Institui o Dia Nacional da Saúde Bucal.")).toEqual([]);
    expect(
      lawAreas("Declara de interesse social, para fins de desapropriação, o imóvel rural X."),
    ).toEqual([]);
    expect(lawAreas("Inclui o cadastro no rol de dados do Sistema Nacional.")).toEqual([]);
  });

  it("acha a pasta do mandato na virada do ano", () => {
    const urls = lawBoards(2027).map((b) => b.url);
    expect(urls).toContain(
      "https://www.planalto.gov.br/ccivil_03/_ato2027-2030/2027/lei/_leis2027.htm",
    );
    expect(urls).toContain(URL_DECRETOS);
    expect(urls).toContain(URL_MPS);
  });

  it("busca por palavra e ordena da mais nova para a mais antiga", () => {
    const law = (name: string, date: string, areas = ["saude"]) =>
      ({ name, date, areas, kind: "Lei", summary: "Trata do SUS.", url: name }) as const;
    const items = [law("A", "2026-01-01"), law("B", "2026-05-01"), law("C", "2026-06-01", [])].map(
      (l) => ({ ...l, areas: [...l.areas] }),
    );
    expect(searchNewLaws(items, { words: ["sus"] }).map((l) => l.name)).toEqual(["B", "A"]);
    expect(searchNewLaws(items, { words: [], area: "aereo" })).toEqual([]);
  });
});
