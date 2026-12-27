/**
 * Leis e decretos novos, lidos automaticamente dos quadros de legislação do Planalto
 * (publicação oficial da Presidência da República).
 *
 * O texto mostrado é a ementa oficial. A área vem de palavras-chave da ementa; norma que não
 * trata de nenhuma área do blog (nomeações, datas comemorativas, crédito orçamentário) não aparece.
 */
import { classifyAreas } from "./radar";
import { countMatches, indexText, normalizeSearch } from "./text";

export type LawKind = "Lei" | "Lei complementar" | "Decreto" | "Medida provisória";

export type Law = {
  /** Identificação oficial, ex.: "Lei nº 15.598, de 23.12.2026". */
  name: string;
  kind: LawKind;
  /** Data da norma (AAAA-MM-DD). */
  date: string;
  /** Ementa oficial, literal. */
  summary: string;
  /** Situação da medida provisória, ex.: "Em Tramitação". */
  status?: string;
  url: string;
  areas: string[];
};

export type LawsResult = {
  items: Law[];
  /** Quadros que o Planalto não entregou nesta leitura. */
  missing: LawKind[];
  checkedAt: string;
};

/** Meses de legislação mostrados. */
export const LAWS_MONTHS = 12;

/** Atos sem regra de interesse do leitor: orçamento, pessoal, homenagens, imóvel ou acordo específico. */
const ROUTINE = [
  /^abre\b/,
  /\bcredito (extraordinario|suplementar|especial)\b/,
  /\b(quadro de pessoal|cargos em comissao|estrutura regimental|planos especiais de cargos|carreira de auditoria|adidancias)\b/,
  /^(institui|cria) (o|a) (dia|mes|ano|semana|campanha|medalha|simbolo)\b/,
  /\bcomo (o )?mes d/,
  /^(denomina|confere|inscreve|reconhece|qualifica|autoriza a nomeacao|promulga|executa)\b/,
  /^declara (de|o|a|os|as)\b/,
  /^dispoe sobre as indicacoes\b/,
  /\bprograma de parcerias de investimentos\b/,
  /\bdestinad[oa] ao comite\b/,
];

/** Expressões de ementa que casariam com a área errada ("rol de dados" não é o rol da ANS). */
const NOISE =
  /\brol d[eao]s?\b|precos ao consumidor|\b(zonas?|areas?|escolas?) rura(l|is)\b|medicina veterinaria|telecomunicacoes por cooperativas/g;

/** Termos próprios de ementa, que nas notícias do radar seriam amplos demais. */
const EXTRA: [RegExp, string[]][] = [
  [/\bsalario minimo\b/, ["trabalhista", "previdenciario"]],
  [
    /consolidacao das leis do trabalho|\btrabalho (domestico|escravo|remoto|avulso)\b|licenca-(maternidade|paternidade)|jornada de trabalho|repouso semanal|condicoes de trabalho/,
    ["trabalhista"],
  ],
  [/lei n[ºo] 10\.406\b/, ["civil"]],
  [/lei n[ºo] 8\.24[25]\b|\blocacao de imove/, ["civil"]],
  [/lei n[ºo] 11\.101\b|recuperacao judicial/, ["civil"]],
  [/\bfertilizante|cana-de-acucar|borracha natural/, ["agronegocio"]],
  [/implantes? cirurgic/, ["saude"]],
  [/lei n[ºo] 7\.565\b/, ["aereo"]],
];

/** Áreas do blog de uma norma, a partir da ementa oficial. */
export function lawAreas(summary: string): string[] {
  const s = normalizeSearch(summary);
  if (ROUTINE.some((re) => re.test(s))) return [];
  const extra = EXTRA.filter(([re]) => re.test(s)).flatMap(([, a]) => a);
  return [...new Set([...classifyAreas(s.replace(NOISE, " ")), ...extra])];
}

const LAW_INDEX = new WeakMap<Law, string>();

function lawText(l: Law): string {
  let text = LAW_INDEX.get(l);
  if (!text) {
    text = indexText(`${l.kind} ${l.name} ${l.name.replace(/\./g, "")} ${l.summary}`);
    LAW_INDEX.set(l, text);
  }
  return text;
}

/** Normas da área que têm todas as palavras da busca, das mais novas para as mais antigas. */
export function searchNewLaws(
  items: Law[],
  { words, area, matches }: { words: string[]; area?: string; matches?: (text: string) => boolean },
): Law[] {
  return items
    .filter((l) => (area ? l.areas.includes(area) : l.areas.length > 0))
    .filter((l) => !matches || matches(lawText(l)))
    .filter((l) => !words.length || countMatches(lawText(l), words) === words.length)
    .sort((a, b) => b.date.localeCompare(a.date) || b.name.localeCompare(a.name));
}
