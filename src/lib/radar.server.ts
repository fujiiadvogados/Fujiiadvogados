import { XMLParser } from "fast-xml-parser";

import {
  classifyAreas,
  type RadarItem,
  type RadarKind,
  type RadarResult,
  type RadarSourceStatus,
} from "./radar";
import { normalizeSearch } from "./text";
import { isOfficialHost, RADAR_SOURCES, type RadarSource } from "./radar-sources";

const PER_SOURCE = 20;
const TIMEOUT_MS = 10000;
/** Pedidos simultâneos por domínio: a Câmara recusa rajadas de vários feeds ao mesmo tempo. */
const PER_HOST = 3;
/** Prazo total da leitura, para a página nunca esperar demais pelas fontes lentas. */
const DEADLINE_MS = 20000;
/**
 * Só evita leituras repetidas em sequência na mesma instância. Quem dá o ritmo de 30 min é a CDN
 * (ver api.public.radar.ts); os dois prazos somados não passam de 30 min.
 */
const CACHE_MS = 4 * 60 * 1000;

type Entry = Record<string, unknown>;

function text(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "#text" in value)
    return String((value as { "#text": unknown })["#text"]);
  return "";
}

function linkOf(entry: Entry): string {
  const link = entry["link"];
  if (typeof link === "string") return link.trim();
  const list = Array.isArray(link) ? link : [link];
  for (const l of list) {
    if (typeof l === "string") return l.trim();
    if (l && typeof l === "object") {
      const o = l as Record<string, unknown>;
      if (!o["@_rel"] || o["@_rel"] === "alternate") return String(o["@_href"] ?? "").trim();
    }
  }
  return text(entry["guid"]).trim();
}

function clean(s: string): string {
  return s
    .replace(/<[^>]*>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, "–")
    .replace(/&#039;|&#8217;/g, "’")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** O STJ publica a data em português ("Sex, dez 25 2026 06:50:00"), que o JavaScript não entende. */
export function normalizeDate(date: string): string {
  if (!date || !Number.isNaN(Date.parse(date))) return date;
  const m = date
    .toLowerCase()
    .match(/([a-zç]{3})[a-zç]*\.?\s+(\d{1,2}),?\s+(\d{4})(?:\s+(\d{2}:\d{2}))?/);
  const month = m ? MONTHS.indexOf(m[1]!) + 1 : 0;
  if (!m || !month) return date;
  const two = (n: string | number) => String(n).padStart(2, "0");
  return `${m[3]}-${two(month)}-${two(m[2]!)}T${m[4] ?? "12:00"}:00-03:00`;
}

/** Lê um feed RSS/Atom e devolve os itens válidos (link https em domínio oficial). */
export function parseFeed(
  xml: string,
  source: string,
  kind: RadarKind = "Notícia",
  { areas, titleWithSummary }: Pick<RadarSource, "areas" | "titleWithSummary"> = {},
): RadarItem[] {
  // Alguns feeds oficiais (ex.: WordPress) trazem pequenos erros de XML; tenta ler assim mesmo.
  if (!/<(rss|feed|rdf:RDF)[\s>]/i.test(xml)) throw new Error("não é um feed");
  const data = new XMLParser({ ignoreAttributes: false, removeNSPrefix: true }).parse(xml);
  const raw = data.feed?.entry ?? data.rss?.channel?.item ?? data.RDF?.item;
  if (!raw) throw new Error("sem itens");
  const list: Entry[] = Array.isArray(raw) ? raw : [raw];
  const items: RadarItem[] = [];
  for (const entry of list.slice(0, PER_SOURCE)) {
    const summary = clean(text(entry["description"] ?? entry["summary"] ?? entry["content"])).slice(
      0,
      400,
    );
    const heading = clean(text(entry["title"]));
    const title =
      titleWithSummary && summary
        ? `${heading}: ${summary.length > 180 ? `${summary.slice(0, 180).replace(/\s+\S*$/, "")}…` : summary}`
        : heading;
    // O Banco Central publica os links com barra dupla depois do domínio.
    const url = linkOf(entry).replace(/^(https:\/\/[^/]+)\/\/+/, "$1/");
    if (!title || !url.startsWith("https://")) continue;
    let host: string;
    try {
      host = new URL(url).hostname;
    } catch {
      continue;
    }
    if (!isOfficialHost(host)) continue;
    const date = normalizeDate(
      text(entry["published"] ?? entry["updated"] ?? entry["pubDate"] ?? entry["date"]),
    );
    items.push({
      title,
      url,
      date,
      source,
      kind,
      areas: [...new Set([...(areas ?? []), ...classifyAreas(title, summary)])],
    });
  }
  return items;
}

async function readSource(
  src: RadarSource,
  deadline?: AbortSignal,
): Promise<{ items: RadarItem[]; status: RadarSourceStatus; timedOut?: boolean }> {
  const started = Date.now();
  try {
    const res = await fetch(src.url.replace("{ano}", String(new Date().getFullYear())), {
      signal: deadline
        ? AbortSignal.any([AbortSignal.timeout(TIMEOUT_MS), deadline])
        : AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; FujiiBiblioteca/1.0; +https://www.fujiiadvogados.com.br/blog)",
        Accept:
          "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5",
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = parseFeed(await res.text(), src.name, src.kind, src);
    lastGood.set(src.url, items);
    return {
      items,
      status: { source: src.url, ok: true, count: items.length, ms: Date.now() - started },
    };
  } catch (e) {
    const error = e instanceof Error ? e.message : "erro";
    console.error("Radar: fonte indisponível", src.url, error);
    const timedOut = ["TimeoutError", "AbortError"].includes((e as Error | undefined)?.name ?? "");
    return { ...failed(src, error, Date.now() - started), timedOut };
  }
}

/** Falha passageira: mantém a última leitura boa desta fonte, se houver. */
function failed(src: RadarSource, error: string, ms: number) {
  const items = lastGood.get(src.url) ?? [];
  return { items, status: { source: src.url, ok: false, count: items.length, error, ms } };
}

let cache: { at: number; value: RadarResult } | undefined;
const lastGood = new Map<string, RadarItem[]>();

/** Lê as fontes em paralelo, com no máximo PER_HOST pedidos simultâneos por domínio. */
async function readAll(sources: RadarSource[]) {
  const deadline = AbortSignal.timeout(DEADLINE_MS);
  const byHost = new Map<string, number[]>();
  sources.forEach((s, i) => {
    const host = new URL(s.url).hostname;
    byHost.set(host, [...(byHost.get(host) ?? []), i]);
  });
  const out: Awaited<ReturnType<typeof readSource>>[] = new Array(sources.length);
  await Promise.all(
    [...byHost.values()].flatMap((indexes) => {
      const queue = [...indexes];
      let silent = false;
      let answered = false;
      return Array.from({ length: Math.min(PER_HOST, queue.length) }, async () => {
        for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
          // Domínio que esgotou o prazo sem responder a nenhum pedido: não gasta mais 10 s por
          // fonte, e a página recebe o resto antes.
          if (silent && !answered) {
            out[i] = failed(sources[i]!, "domínio sem resposta", 0);
            continue;
          }
          const r = await readSource(sources[i]!, deadline);
          out[i] = r;
          if (r.status.ok) answered = true;
          else if (r.timedOut) silent = true;
        }
      });
    }),
  );
  return out;
}

/** Mesmo título em até 7 dias é a mesma notícia; depois disso pode ser só um título que se repete. */
const SAME_NEWS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Câmara e Senado publicam a mesma notícia com o mesmo título: fica a mais recente, com as áreas
 * das duas. Espera a lista já ordenada da mais nova para a mais antiga.
 */
export function mergeSameNews(items: RadarItem[]): RadarItem[] {
  const kept = new Map<string, RadarItem>();
  const out: RadarItem[] = [];
  for (const item of items) {
    const key = normalizeSearch(item.title)
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    const newer = kept.get(key);
    const gap = newer ? Date.parse(newer.date) - Date.parse(item.date) : NaN;
    if (newer && newer.source !== item.source && gap <= SAME_NEWS_MS) {
      newer.areas = [...new Set([...newer.areas, ...item.areas])];
      continue;
    }
    // Cópia: os itens originais ficam guardados na última leitura boa de cada fonte.
    const copy = { ...item };
    kept.set(key, copy);
    out.push(copy);
  }
  return out;
}

/** Lê todas as fontes (com cache curto por instância) e remove duplicados. */
export async function readRadar(force = false): Promise<RadarResult> {
  if (!force && cache && Date.now() - cache.at < CACHE_MS) return cache.value;
  const results = await readAll(RADAR_SOURCES);
  const seen = new Set<string>();
  const unique = results
    .flatMap((r) => r.items)
    .filter((i) => {
      // Só o fragmento sai: no STJ cada informativo difere apenas pela query string.
      const key = i.url.replace(/#.*$/, "").replace(/[?&]from=feed$/, "");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
  const items = mergeSameNews(unique);
  const value: RadarResult = {
    items,
    sources: results.map((r) => r.status),
    checkedAt: new Date().toISOString(),
  };
  if (items.length) cache = { at: Date.now(), value };
  return value;
}
