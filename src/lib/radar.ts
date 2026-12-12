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
};

export type RadarSourceStatus = { source: string; ok: boolean; count: number; error?: string };

export type RadarResult = {
  items: RadarItem[];
  sources: RadarSourceStatus[];
  checkedAt: string;
};

/**
 * Palavras-chave por área. Termos com até 4 letras (ex.: "ans", "sus", "clt")
 * exigem palavra inteira; os demais valem como início de palavra ("tribut" casa
 * com "tributário", "tributação"…). Tudo é comparado sem acentos.
 */
export const AREA_KEYWORDS: Record<string, string[]> = {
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
    "fiscal",
    "execucao fiscal",
    "divida ativa",
    "carf",
    "refis",
    "transacao tributaria",
    "contribuinte",
    "reforma tributaria",
    "simples nacional",
    "imposto de renda",
    "arrecadacao",
    "aliquota",
  ],
  trabalhista: [
    "trabalh",
    "clt",
    "tst",
    "empregad",
    "empregador",
    "emprego",
    "rescis",
    "fgts",
    "terceiriz",
    "jornada",
    "horas extras",
    "sindica",
    "salario",
    "assedio moral",
    "acidente de trabalho",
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
    "bancari",
    "banco",
    "juros",
    "tarifa",
    "negativacao",
    "cadastro de inadimplentes",
    "cobranca indevida",
    "fornecedor",
    "compra",
    "telefonia",
    "companhia aerea",
    "voo",
    "superendividamento",
    "pix",
    "publicidade",
    "propaganda",
    "desenrola",
    "comercio eletronico",
  ],
  civil: [
    "codigo civil",
    "contrato",
    "responsabilidade civil",
    "indeniza",
    "dano moral",
    "danos morais",
    "usucapi",
    "posse",
    "condomin",
    "locacao",
    "aluguel",
    "inventario",
    "heranca",
    "sucess",
    "prescricao",
    "imovel",
    "imobiliari",
    "cartorio",
    "registro de imoveis",
    "herdeir",
    "credor",
    "devedor",
    "leilao judicial",
    "processo civil",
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
    "terra",
    "terras",
  ],
  agronegocio: [
    "agronegocio",
    "agro",
    "agropecu",
    "produtor rural",
    "produtores rurais",
    "cpr",
    "credito rural",
    "plano safra",
    "safra",
    "pronaf",
    "cooperativ",
    "rural",
    "fiagro",
    "barter",
    "pecuari",
    "soja",
    "milho",
    "graos",
    "rurais",
    "agricultor",
    "agricola",
    "cacau",
    "cafe",
    "carne",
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
    "tratamento",
    "hospital",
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
  const t = normalizeSearch(term).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const end = t.length <= 4 ? "(?![a-z0-9])" : "";
  return new RegExp(`(?<![a-z0-9])${t}${end}`);
}

const PATTERNS: [string, RegExp[]][] = Object.entries(AREA_KEYWORDS).map(([area, terms]) => [
  area,
  terms.map(termPattern),
]);

/** Classifica um texto nas áreas do blog a partir das palavras-chave. */
export function classifyAreas(text: string): string[] {
  const n = normalizeSearch(text);
  return PATTERNS.filter(([, patterns]) => patterns.some((p) => p.test(n))).map(([area]) => area);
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
