/**
 * Radar oficial: notícias, normas e decisões publicadas por fontes públicas oficiais
 * (tribunais, Congresso e órgãos do governo), lidas automaticamente dos feeds RSS.
 *
 * O radar NÃO cria conteúdo jurídico: mostra apenas título, data e link da publicação
 * oficial, classificada por área a partir de palavras-chave. As análises do escritório
 * continuam em src/lib/content.ts e só entram no ar depois da revisão do Dr. Domingos.
 */
import { countMatches, indexText, normalizeSearch } from "./text";

export type RadarItem = {
  title: string;
  url: string;
  date: string;
  source: string;
  /** Áreas do blog a que a publicação se refere (pode ser vazia). */
  areas: string[];
  /** "Jurisprudência" para informativos e decisões de tribunais; "Notícia" para o resto. */
  kind?: RadarKind;
};

export type RadarKind = "Jurisprudência" | "Notícia";

export type RadarSourceStatus = {
  source: string;
  ok: boolean;
  count: number;
  error?: string;
  /** Tempo de resposta, para diagnóstico. */
  ms?: number;
};

/** Prazo prometido ao leitor: as fontes são relidas a cada 30 minutos. */
export const RADAR_INTERVAL_MS = 30 * 60 * 1000;

/**
 * Quando a página deve pedir o radar de novo. A CDN entrega na hora a última leitura e refaz a
 * leitura por trás; se o que chegou já passou de 30 min, a página volta a pedir em 20 s para
 * mostrar a leitura nova. Depois de várias tentativas seguidas, espaça para 5 min.
 */
export function radarRefetchDelay(
  checkedAt: string | undefined,
  tries: number,
  now: number = Date.now(),
): number {
  const age = now - (Date.parse(checkedAt ?? "") || 0);
  if (age < RADAR_INTERVAL_MS) return Math.max(RADAR_INTERVAL_MS - age, 20_000);
  return tries <= 4 ? 20_000 : 5 * 60_000;
}

const SOURCE_NAMES: [string, string][] = [
  ["stj.jus.br", "STJ"],
  ["bcb.gov.br", "Banco Central"],
  ["camara.leg.br", "Câmara dos Deputados"],
  ["senado.leg.br", "Senado"],
  ["ebc.com.br", "Agência Brasil"],
];

/** Instituições que não responderam a nenhum pedido na última leitura. */
export function silentSources(sources: RadarSourceStatus[]): string[] {
  return SOURCE_NAMES.filter(([host]) => {
    const own = sources.filter((s) => new URL(s.source).hostname.endsWith(host));
    return own.length > 0 && own.every((s) => !s.ok);
  }).map(([, name]) => name);
}

export type RadarResult = {
  items: RadarItem[];
  sources: RadarSourceStatus[];
  checkedAt: string;
};

/**
 * Palavras-chave por área. Termos com até 4 letras (ex.: "ans", "sus", "clt")
 * exigem palavra inteira; os demais valem como início de palavra ("tribut" casa
 * com "tributário", "tributação"…). Um "$" no fim também exige palavra inteira
 * ("milho$" não casa com "milhões"). Tudo é comparado sem acentos.
 */
export const AREA_KEYWORDS: Record<string, string[]> = {
  // Temas só do blog (Civil e Trabalho): aparecem no radar do blog, nunca nas páginas do site.
  civil: [
    "codigo civil",
    "responsabilidade civil",
    "usucapiao",
    "inventario",
    "heranca",
    "testamento",
    "divorcio",
    "pensao alimenticia",
    "condominio",
    "inquilinato",
  ],
  trabalhista: [
    "trabalhista",
    "trabalhistas",
    "clt",
    "justica do trabalho",
    "tst",
    "fgts",
    "terceirizacao",
    "reforma trabalhista",
    "acidente de trabalho",
    "convencao coletiva",
  ],
  tributario: [
    "tribut",
    "imposto",
    "icms",
    "pis",
    "cofins",
    "irpf",
    "irpj",
    "csll",
    "ipi",
    "iss",
    "ibs",
    "cbs",
    "receita federal",
    "fisco",
    "carf",
    "contribuinte",
    "reforma tributaria",
    "simples nacional",
    "imposto de renda",
    "arrecadacao",
    "aliquota",
    "fiscalizacao tributaria",
  ],
  "execucoes-fiscais": [
    "execucao fiscal",
    "execucoes fiscais",
    "divida ativa",
    "pgfn",
    "procuradoria-geral da fazenda",
    "cda",
    "penhora",
    "bloqueio de bens",
    "transacao tributaria",
    "refis",
    "regularize",
    "parcelamento de debitos",
    "redirecionamento",
    "pre-executividade",
  ],
  previdenciario: [
    "inss",
    "previdenc",
    "aposentad",
    "beneficio previdenciario",
    "bpc",
    "loas",
    "pensao por morte",
    "auxilio-doenca",
    "auxilio por incapacidade",
    "salario-maternidade",
    "segurado",
    "rgps",
  ],
  consumidor: [
    "consumidor",
    "cdc",
    "procon",
    "senacon",
    "negativacao",
    "cadastro de inadimplentes",
    "cobranca indevida",
    "fornecedor",
    "telefonia",
    "publicidade",
    "propaganda",
    "comercio eletronico",
    "compras online",
    "e-commerce",
    "direito de arrependimento",
  ],
  bancario: [
    "bancari",
    "banco central",
    "bacen",
    "febraban",
    "instituicao financeira",
    "instituicoes financeiras",
    "consignado",
    "cartao de credito",
    "rotativo",
    "juros abusivos",
    "superendividamento",
    "pix",
    "golpe do pix",
    "fraude bancaria",
    "emprestimo",
    "desenrola",
    "open finance",
    "financiamento imobiliario",
    "financiamento de veiculo",
  ],
  aereo: [
    "anac",
    "aviacao",
    "aeroporto",
    "companhia aerea",
    "companhias aereas",
    "transporte aereo",
    "voo",
    "voos",
    "bagagem",
    "bagagens",
    "overbooking",
    "passagem aerea",
    "passagens aereas",
  ],
  agrario: [
    "agrari",
    "reforma agraria",
    "incra",
    "desapropria",
    "imovel rural",
    "propriedade rural",
    "regularizacao fundiaria",
    "fundiari",
    "arrendamento",
    "parceria rural",
    "car",
    "itr",
    "georreferenc",
    "funcao social",
    "terra indigena",
    "terras indigenas",
    "demarcacao",
  ],
  agronegocio: [
    "agronegocio",
    "agro",
    "agropecu",
    "produtor rural",
    "zona rural",
    "setor rural",
    "produtores rurais",
    "cpr",
    "credito rural",
    "plano safra",
    "safra",
    "pronaf",
    "cooperativ",
    "fiagro",
    "barter",
    "pecuari",
    "soja",
    "milho$",
    "graos",
    "rurais",
    "agricultor",
    "agricola",
    "cacau",
  ],
  saude: [
    "saude",
    "plano de saude",
    "planos de saude",
    "operadora",
    "ans",
    "rol",
    "sus",
    "medicament",
    "medic",
    "anvisa",
    "erro medico",
    "prontuario",
    "cfm",
    "paciente",
    "vacina",
    "cirurgia",
  ],
};

function termPattern(term: string): RegExp {
  const whole = term.endsWith("$");
  const t = normalizeSearch(whole ? term.slice(0, -1) : term).replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
  const end = whole || t.length <= 4 ? "(?![a-z0-9])" : "";
  return new RegExp(`(?<![a-z0-9])${t}${end}`);
}

const PATTERNS: [string, RegExp[]][] = Object.entries(AREA_KEYWORDS).map(([area, terms]) => [
  area,
  terms.map(termPattern),
]);

/**
 * Classifica uma publicação nas áreas do blog. Basta um termo da área no título;
 * no resumo são exigidos dois termos diferentes, para evitar que uma menção solta
 * (ex.: "zona rural" numa notícia de saúde) coloque a publicação na área errada.
 */
export function classifyAreas(title: string, summary = ""): string[] {
  const t = normalizeSearch(title);
  const s = normalizeSearch(summary);
  return PATTERNS.filter(
    ([, patterns]) =>
      patterns.some((p) => p.test(t)) || patterns.filter((p) => p.test(s)).length >= 2,
  ).map(([area]) => area);
}

/** Filtro "Publicação" da biblioteca: análises não existem no radar; decisões sim. */
export function radarMatchesKind(item: RadarItem, kind?: string): boolean {
  if (!kind) return true;
  return kind === "Jurisprudência" && item.kind === "Jurisprudência";
}

/** Itens de uma área, mais recentes primeiro. Sem área: todos. */
export function radarForArea(items: RadarItem[], area?: string): RadarItem[] {
  const list = area ? items.filter((i) => i.areas.includes(area)) : items;
  return [...list].sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
}

/** Itens do radar que contêm todas as palavras relevantes da busca. */
export function searchRadar(items: RadarItem[], words: string[], area?: string): RadarItem[] {
  if (!words.length) return [];
  return radarForArea(items, area).filter((item) => {
    const text = indexText(`${item.title} ${item.source}`);
    return countMatches(text, words) === words.length;
  });
}
