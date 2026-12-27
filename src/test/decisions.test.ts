import { afterEach, describe, expect, it, vi } from "vitest";
import { decisionAreas, decisionMatchesKind, searchDecisions } from "@/lib/decisions";
import { parseInformativo, readDecisions } from "@/lib/decisions.server";
import { searchWords } from "@/lib/text";

/** Mesma estrutura de células do informativo do STJ (rótulo com ícones, ODS com HTML no title). */
const note = (
  id: string,
  o: { process: string; branch: string; theme: string; thesis?: string },
) => `
<a href="/jurisprudencia/externo/informativo/?livre=@CNOT=${id}">x</a>
<div class="divLinha"><div class="divCell clsInformativoLabel"><label><input type="checkbox"></label>
  <img src="/i.png" /> Processo </div>
  <div class="divCell clsInformativoTexto"><p>${o.process}</p></div>
</div>
<div class="divLinha"><div class="divCell clsInformativoLabel">Ramo do Direito</div>
  <div class="divCell clsInformativoTexto"><p>${o.branch}</p></div>
</div>
<div class="divLinha"><div class="divCell clsInformativoLabel"><span>Tema</span>
  <div class="listaODS"><a title="<div class='text-start'>Objetivo 16</div>"><img src="/o.svg"/></a></div></div>
  <div class="divCell clsInformativoTexto"><p>${o.theme}</p></div>
</div>
${
  o.thesis
    ? `<div class="divLinha clsDestaqueAzul"><div class="divCell clsInformativoLabel">Destaque</div></div>
<div class="divLinha clsDestaqueAzul"><div class="divCell clsInformativoTextoFormatado">
  <p>${o.thesis}</p></div>
</div>`
    : ""
}`;

const page = [
  note("000001", {
    process:
      '<a href="#">REsp 2.237.254-SC</a>, Rel. Ministra Fulana, Primeira Seção, por unanimidade, julgado em 1º/9/2026, DJEN 28/9/2026 (<a>Tema repetitivo 1393</a>).',
    branch: "DIREITO TRIBUTÁRIO",
    theme: "Execução fiscal. Devedor falecido. Tema repetitivo 1393.",
    thesis:
      "O redirecionamento <em>só</em> &eacute; admitido depois da cita&ccedil;&atilde;o &sect;&nbsp;1&ordm;.",
  }),
  note("000002", {
    process: "HC 1-SP, Rel. Ministro Beltrano, Sexta Turma, julgado em 2/9/2026.",
    branch: "DIREITO TRIBUTÁRIO, DIREITO PROCESSUAL PENAL",
    theme: "Crime contra a ordem tributária.",
    thesis: "Matéria penal.",
  }),
  note("000003", {
    process: "ProRQF no REsp 3-RS, Rel. Ministro Sicrano, Segunda Seção, julgado em 3/9/2026.",
    branch: "DIREITO CIVIL",
    theme: "Afetação de recurso.",
  }),
].join("\n");

const feed = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom">${[914, 913]
  .map(
    (n) =>
      `<entry><title>Informativo n. ${n} - 15 de Dezembro de 2026</title><link href="https://ww2.stj.jus.br/?livre=${n}"/><updated>2026-12-15T00:00:00-03:00</updated></entry>`,
  )
  .join("")}</feed>`;

afterEach(() => vi.unstubAllGlobals());

describe("decisões do STJ", () => {
  it("lê processo, órgão, data, tema e destaque; ignora penal e nota sem destaque", () => {
    expect(parseInformativo(page, 912)).toEqual([
      {
        id: "000001",
        case: "REsp 2.237.254-SC",
        panel: "Primeira Seção",
        judged: "2026-09-01",
        qualified: "Tema Repetitivo 1393",
        theme: "Execução fiscal. Devedor falecido. Tema repetitivo 1393.",
        thesis: "O redirecionamento só é admitido depois da citação § 1º.",
        edition: 912,
        url: "https://processo.stj.jus.br/jurisprudencia/externo/informativo/?livre=@CNOT=000001",
        areas: ["tributario", "execucoes-fiscais"],
      },
    ]);
  });

  it("usa o ramo do STJ e completa só as áreas que ele não separa", () => {
    expect(decisionAreas("DIREITO DO CONSUMIDOR", "Plano de saúde. Cobertura.")).toEqual([
      "consumidor",
      "saude",
    ]);
    expect(decisionAreas("DIREITO PROCESSUAL CIVIL", "Honorários.")).toEqual([]);
  });

  it("filtra por área, palavras e tipo", () => {
    const items = parseInformativo(page, 912);
    expect(searchDecisions(items, { words: searchWords("execuções fiscais") })).toHaveLength(1);
    expect(searchDecisions(items, { words: [], area: "saude" })).toHaveLength(0);
    expect(decisionMatchesKind(items[0]!, "Tese")).toBe(true);
    expect(decisionMatchesKind(items[0]!, "Súmula")).toBe(false);
  });

  it("entrega o que conseguiu ler e avisa quando uma edição falha", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", async (url: string) => {
      if (url.endsWith("Feed")) return new Response(feed);
      return url.includes("0913") ? new Response("bloqueado", { status: 403 }) : new Response(page);
    });
    const r = await readDecisions(true);
    expect(r.complete).toBe(false);
    expect(r.editions).toEqual([914]);
    expect(r.items).toHaveLength(1);
  });
});
