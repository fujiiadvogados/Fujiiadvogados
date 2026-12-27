import { decisionAreas, type Decision, type DecisionsResult } from "./decisions";
import { parseFeed } from "./radar.server";

const BASE = "https://processo.stj.jus.br/jurisprudencia/externo";
const FEED = `${BASE}/InformativoFeed`;
/** Edições lidas: cerca de três meses de julgamentos. */
export const EDITIONS = 12;
/** O STJ responde 403 a rajadas de pedidos; duas edições por vez passam. */
const PARALLEL = 2;
const TIMEOUT_MS = 12_000;
const DEADLINE_MS = 25_000;
const CACHE_MS = 30 * 60 * 1000;

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (compatible; FujiiBiblioteca/1.0; +https://www.fujiiadvogados.com.br/blog)",
  Accept: "text/html, application/atom+xml;q=0.9, */*;q=0.5",
};

const ENTITIES: Record<string, string> = {
  nbsp: " ",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  sect: "§",
  ordm: "º",
  ordf: "ª",
  deg: "°",
  ndash: "–",
  mdash: "—",
  ldquo: "“",
  rdquo: "”",
  lsquo: "‘",
  rsquo: "’",
  hellip: "…",
};
const ACCENTS: Record<string, string> = {
  acute: "\u0301",
  grave: "\u0300",
  circ: "\u0302",
  tilde: "\u0303",
  cedil: "\u0327",
  uml: "\u0308",
};

function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (m, h: string) => codePoint(parseInt(h, 16), m))
    .replace(/&#(\d+);/g, (m, d: string) => codePoint(Number(d), m))
    .replace(/&([a-z])(acute|grave|circ|tilde|cedil|uml);/gi, (_, l: string, a: string) =>
      (l + ACCENTS[a.toLowerCase()]).normalize("NFC"),
    )
    .replace(/&([a-z]+);/gi, (m, n: string) => ENTITIES[n.toLowerCase()] ?? m);
}

function codePoint(n: number, fallback: string): string {
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : fallback;
}

/** HTML → texto corrido. Marcas de estilo no meio da palavra não viram espaço. */
function plain(html: string): string {
  return decodeEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<\/?(?:p|div|br|li|ul|ol|tr|td|table)\b[^>]*>/gi, " ")
      .replace(/<[^>]*>/g, ""),
  )
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:)])/g, "$1")
    .trim();
}

/** Células rótulo → texto de uma nota ("Processo", "Ramo do Direito", "Tema", "Destaque"…). */
function field(block: string, label: string): string {
  // O rótulo vem depois de ícones e caixas de seleção; o texto está na próxima célula de texto.
  for (const cell of block.split('clsInformativoLabel">').slice(1)) {
    const [head, rest] = split(cell, '<div class="divCell clsInformativoTexto');
    if (!rest || !plain(head).startsWith(label)) continue;
    const m = rest.match(/^(?:Formatado)?">([\s\S]*?)<\/div>\s*<\/div>/);
    return m ? plain(m[1]!) : "";
  }
  return "";
}

function split(text: string, mark: string): [string, string] {
  const at = text.indexOf(mark);
  return at < 0 ? [text, ""] : [text.slice(0, at), text.slice(at + mark.length)];
}

/** "julgado em 1º/9/2026" → "2026-09-01". */
function judgedDate(process: string): string | undefined {
  const m = process.match(/julgado em (\d{1,2})[º°]?\/(\d{1,2})\/(\d{4})/);
  return m ? `${m[3]}-${m[2]!.padStart(2, "0")}-${m[1]!.padStart(2, "0")}` : undefined;
}

/** Lê as notas de uma edição do informativo. Notas sem destaque (só afetação) ficam fora. */
export function parseInformativo(html: string, edition: number): Decision[] {
  const blocks = new Map<string, string>();
  for (const part of html.split(/(?=livre=@CNOT=\d)/).slice(1)) {
    const id = part.match(/^livre=@CNOT=(\d+)/)![1]!;
    blocks.set(id, (blocks.get(id) ?? "") + part);
  }
  const items: Decision[] = [];
  for (const [id, block] of blocks) {
    const process = field(block, "Processo");
    const theme = field(block, "Tema");
    const thesis = field(block, "Destaque");
    const areas = decisionAreas(field(block, "Ramo do Direito"), theme);
    if (!process || !theme || !thesis || !areas.length) continue;
    const panel = process.match(
      /(?:Primeira|Segunda|Terceira|Quarta) (?:Turma|Seção)|Corte Especial/,
    );
    const qualified = process.match(/Tema (?:Repetitivo|de Relevância) [\d.]+\d/i);
    const judged = judgedDate(process);
    items.push({
      id,
      case: /segredo de justiça/i.test(process.slice(0, 60))
        ? "Processo em segredo de justiça"
        : process.split(/,\s*Rel\b/)[0]!.trim(),
      ...(panel ? { panel: panel[0] } : {}),
      ...(judged ? { judged } : {}),
      ...(qualified ? { qualified: qualified[0].replace(/repetitivo/, "Repetitivo") } : {}),
      theme,
      thesis,
      edition,
      url: `${BASE}/informativo/?livre=@CNOT=${id}`,
      areas,
    });
  }
  return items;
}

async function get(url: string, deadline: AbortSignal): Promise<string> {
  const res = await fetch(url, {
    headers: HEADERS,
    signal: AbortSignal.any([AbortSignal.timeout(TIMEOUT_MS), deadline]),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const charset = res.headers.get("content-type")?.match(/charset=([\w-]+)/i)?.[1] ?? "iso-8859-1";
  return new TextDecoder(charset).decode(await res.arrayBuffer());
}

/** Edições já lidas nesta instância: depois de publicada, a edição não muda. */
const editionCache = new Map<number, Decision[]>();
let cache: { at: number; value: DecisionsResult } | undefined;

/** Lê as últimas edições do informativo. Se uma falhar, entrega as outras e marca incompleto. */
export async function readDecisions(force = false): Promise<DecisionsResult> {
  if (!force && cache && Date.now() - cache.at < CACHE_MS) return cache.value;
  const deadline = AbortSignal.timeout(DEADLINE_MS);
  let editions: number[] = [];
  try {
    editions = parseFeed(await get(FEED, deadline), "STJ")
      .map((i) => Number(i.title.match(/Informativo n\.\s*(\d+)/)?.[1]))
      .filter((n) => n > 0)
      .sort((a, b) => b - a)
      .slice(0, EDITIONS);
  } catch (e) {
    console.error("Decisões do STJ: feed indisponível", e instanceof Error ? e.message : e);
  }
  const queue = [...editions];
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let n = queue.shift(); n !== undefined; n = queue.shift()) {
        // A edição mais nova é relida: o STJ pode corrigi-la nos primeiros dias.
        if (editionCache.has(n) && n !== editions[0]) continue;
        try {
          const url = `${BASE}/informativo/?acao=pesquisarumaedicao&livre=${String(n).padStart(4, "0")}.cod.`;
          const items = parseInformativo(await get(url, deadline), n);
          // Página de bloqueio ou manutenção também responde 200, mas não traz nenhuma nota.
          if (!items.length) throw new Error("edição sem decisões");
          editionCache.set(n, items);
        } catch (e) {
          console.error("Decisões do STJ: edição", n, e instanceof Error ? e.message : e);
        }
      }
    }),
  );
  const read = editions.filter((n) => editionCache.has(n));
  const seen = new Set<string>();
  const value: DecisionsResult = {
    items: read
      .flatMap((n) => editionCache.get(n)!)
      .filter((d) => !seen.has(d.id) && Boolean(seen.add(d.id))),
    editions: read,
    complete: editions.length > 0 && read.length === editions.length,
    checkedAt: new Date().toISOString(),
  };
  if (value.complete) cache = { at: Date.now(), value };
  else if (!value.items.length && cache) return cache.value;
  return value;
}
