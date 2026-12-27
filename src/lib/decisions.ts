/**
 * Decisões recentes do STJ, lidas automaticamente do Informativo de Jurisprudência
 * (publicação oficial da Secretaria de Jurisprudência do tribunal).
 *
 * Nada aqui é escrito pelo escritório: tema e destaque são o texto do próprio informativo.
 * A área vem do "Ramo do Direito" informado pelo STJ; palavras-chave só completam as áreas
 * que o tribunal não separa (ex.: execução fiscal fica dentro de Direito Tributário).
 */
import { classifyAreas } from "./radar";
import { countMatches, indexText } from "./text";

export type Decision = {
  /** Número da nota no informativo, ex.: "023247". */
  id: string;
  /** Processo principal, ex.: "REsp 2.205.049-RS". */
  case: string;
  /** Órgão julgador, ex.: "Primeira Seção". */
  panel?: string;
  /** Data do julgamento (AAAA-MM-DD). */
  judged?: string;
  /** Tema de precedente qualificado, ex.: "Tema Repetitivo 1370". */
  qualified?: string;
  /** Assunto, como publicado. */
  theme: string;
  /** "Destaque" do informativo: o entendimento, literal. */
  thesis: string;
  edition: number;
  url: string;
  areas: string[];
};

export type DecisionsResult = {
  items: Decision[];
  /** Edições lidas nesta consulta, da mais nova para a mais antiga. */
  editions: number[];
  /** Falso quando o STJ não entregou alguma edição (a página tenta de novo em 5 min). */
  complete: boolean;
  checkedAt: string;
};

const BRANCH_AREAS: [RegExp, string][] = [
  [/^DIREITO TRIBUTÁRIO$/, "tributario"],
  [/^DIREITO AGRÁRIO$/, "agrario"],
  [/^DIREITO BANCÁRIO$/, "bancario"],
  [/^DIREITO PREVIDENCIÁRIO$/, "previdenciario"],
  [/^DIREITO DA SAÚDE$/, "saude"],
  [/^DIREITO DO CONSUMIDOR$/, "consumidor"],
  [/^DIREITO CIVIL$/, "civil"],
  [/^DIREITO DO TRABALHO$/, "trabalhista"],
];

/** Áreas que o STJ não trata como ramo próprio, ou que aparecem dentro de outro ramo. */
const KEYWORD_AREAS = [
  "execucoes-fiscais",
  "agrario",
  "agronegocio",
  "bancario",
  "aereo",
  "saude",
  "trabalhista",
];

/** Áreas do blog de uma decisão. Matéria penal fica fora: o escritório não atua nela. */
export function decisionAreas(branches: string, theme: string): string[] {
  const list = branches
    .toUpperCase()
    .split(",")
    .map((b) => b.trim());
  if (list.some((b) => b.includes("PENAL"))) return [];
  const official = BRANCH_AREAS.filter(([re]) => list.some((b) => re.test(b))).map(([, a]) => a);
  const extra = classifyAreas(theme).filter((a) => KEYWORD_AREAS.includes(a));
  return [...new Set([...official, ...extra])];
}

const DECISION_INDEX = new WeakMap<Decision, string>();

function decisionText(d: Decision): string {
  let text = DECISION_INDEX.get(d);
  if (!text) {
    text = indexText(`STJ ${d.case} ${d.qualified ?? ""} ${d.theme} ${d.thesis}`);
    DECISION_INDEX.set(d, text);
  }
  return text;
}

/** Decisões da área que têm todas as palavras da busca, das mais novas para as mais antigas. */
export function searchDecisions(
  items: Decision[],
  { words, area, matches }: { words: string[]; area?: string; matches?: (text: string) => boolean },
): Decision[] {
  return items
    .filter((d) => !area || d.areas.includes(area))
    .filter((d) => !matches || matches(decisionText(d)))
    .filter((d) => !words.length || countMatches(decisionText(d), words) === words.length)
    .sort((a, b) => (b.judged ?? "").localeCompare(a.judged ?? "") || b.edition - a.edition);
}

/** Filtro "Publicação": decisões são jurisprudência; "Tese" só as de precedente qualificado. */
export function decisionMatchesKind(d: Decision, kind?: string): boolean {
  if (!kind || kind === "Jurisprudência") return true;
  return kind === "Tese" && Boolean(d.qualified);
}
