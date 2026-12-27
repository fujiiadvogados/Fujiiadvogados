import { plain } from "./html.server";
import { lawAreas, LAWS_MONTHS, type Law, type LawKind, type LawsResult } from "./laws";

/** Quadros de legislação do Planalto: páginas oficiais, atualizadas a cada publicação no DOU. */
const BASE = "https://www.planalto.gov.br/ccivil_03";
const TIMEOUT_MS = 12_000;
const CACHE_MS = 30 * 60 * 1000;

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (compatible; FujiiBiblioteca/1.0; +https://www.fujiiadvogados.com.br/blog)",
  Accept: "text/html",
};

type Board = { kind: LawKind; url: string; year?: number };

/** O Planalto separa as pastas por mandato: 2023-2026, 2027-2030… */
function term(year: number): string {
  const start = year - ((((year - 2023) % 4) + 4) % 4);
  return `${start}-${start + 3}`;
}

/** Quadros a ler: o ano atual e o anterior, para cobrir os últimos 12 meses. */
export function lawBoards(year: number): Board[] {
  const yearly = [year, year - 1].flatMap((y): Board[] => [
    { kind: "Lei", year: y, url: `${BASE}/_ato${term(y)}/${y}/lei/_leis${y}.htm` },
    { kind: "Decreto", year: y, url: `${BASE}/_ato${term(y)}/${y}/decreto/_decretos${y}.htm` },
  ]);
  const terms = [...new Set([term(year), term(year - 1)])];
  return [
    ...yearly,
    { kind: "Lei complementar", url: `${BASE}/leis/lcp/quadro_lcp.htm` },
    ...terms.map((t): Board => ({
      kind: "Medida provisória",
      year: Number(t.slice(0, 4)),
      url: `${BASE}/mpv/quadro/_quadro${t}.htm`,
    })),
  ];
}

const NAMES: Record<LawKind, RegExp> = {
  Lei: /^Lei n/i,
  "Lei complementar": /^Lei Complementar n/i,
  Decreto: /^Decreto n/i,
  "Medida provisória": /^Medida Provis[óo]ria n/i,
};

/** Corrige número digitado errado no quadro ("13.2112") pelo arquivo do link ("d13212.htm"). */
function officialName(name: string, href: string): string {
  const file = href.match(/[a-z](\d{4,5})(?:compilad[oa])?\.htm$/i)?.[1];
  const typed = name.match(/n[º°o]?\s*([\d.]*\d)/i)?.[1];
  if (!file || !typed || typed.replace(/\./g, "") === file) return name;
  return name.replace(typed, `${file.slice(0, -3)}.${file.slice(-3)}`);
}

/** Lê as linhas do quadro: identificação com link, ementa e, nas medidas provisórias, situação. */
export function parseBoard(html: string, kind: LawKind, boardUrl: string): Law[] {
  const items: Law[] = [];
  for (const row of html.split(/<tr\b/i).slice(1)) {
    const cells = row
      .split(/<td\b/i)
      .slice(1)
      .map((c) => c.slice(c.indexOf(">") + 1));
    const link = cells[0]?.match(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!link || !cells[1]) continue;
    const name = officialName(plain(link[2]!), link[1]!);
    const d = name.match(/de\s+(\d{1,2})[º°o]?\s*\.\s*(\d{1,2})\s*\.\s*(\d{4})/);
    const summary = plain(cells[1]).replace(/\s*Mensagem de veto\.?$/i, "");
    if (!NAMES[kind].test(name) || !d || !summary) continue;
    const url = new URL(link[1]!, boardUrl);
    if (url.hostname !== "www.planalto.gov.br") continue;
    url.protocol = "https:";
    const status = kind === "Medida provisória" ? plain(cells[2] ?? "") : "";
    // Medida provisória convertida, rejeitada ou vencida já não vale: a lei de conversão está em Leis.
    if (kind === "Medida provisória" && !/^Em Tramita/i.test(status)) continue;
    items.push({
      name,
      kind,
      date: `${d[3]}-${d[2]!.padStart(2, "0")}-${d[1]!.padStart(2, "0")}`,
      summary,
      ...(status ? { status: "Em tramitação" } : {}),
      url: url.href,
      areas: lawAreas(summary),
    });
  }
  return items;
}

async function readBoard(board: Board): Promise<Law[]> {
  const res = await fetch(board.url, {
    headers: HEADERS,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = new TextDecoder("windows-1252").decode(await res.arrayBuffer());
  const items = parseBoard(html, board.kind, board.url);
  // Página de manutenção também pode responder 200. Quadro de MPs pode estar sem nenhuma vigente.
  if (!items.length && !/Medida Provis/i.test(html)) throw new Error("quadro sem normas");
  return items;
}

let cache: { at: number; value: LawsResult } | undefined;

/** Normas dos últimos 12 meses que tratam das áreas do blog. */
export async function readLaws(force = false, now = new Date()): Promise<LawsResult> {
  if (!force && cache && Date.now() - cache.at < CACHE_MS) return cache.value;
  const year = now.getUTCFullYear();
  const missing = new Set<LawKind>();
  const lists = await Promise.all(
    lawBoards(year).map(async (board) => {
      try {
        return await readBoard(board);
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        // No começo do ano, o quadro novo só existe depois da primeira publicação.
        const notYet = board.year === year && now.getUTCMonth() < 2 && message === "HTTP 404";
        if (!notYet) {
          missing.add(board.kind);
          console.error("Leis do Planalto:", board.url, message);
        }
        return [];
      }
    }),
  );
  const since = new Date(now);
  since.setUTCMonth(since.getUTCMonth() - LAWS_MONTHS);
  const from = since.toISOString().slice(0, 10);
  const seen = new Set<string>();
  const value: LawsResult = {
    items: lists
      .flat()
      .filter((l) => l.areas.length > 0 && l.date >= from)
      .filter((l) => !seen.has(l.url) && Boolean(seen.add(l.url)))
      .sort((a, b) => b.date.localeCompare(a.date)),
    missing: [...missing],
    checkedAt: new Date().toISOString(),
  };
  // Leitura parcial não fica guardada: a próxima visita tenta de novo.
  if (!missing.size) cache = { at: Date.now(), value };
  return value;
}
