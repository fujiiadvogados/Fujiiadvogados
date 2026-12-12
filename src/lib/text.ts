/** Remove acentos e caixa: "Saúde" e "saude" ficam iguais. */
export function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** Palavras que não ajudam a busca ("de", "do", "para"…). */
const STOPWORDS = new Set(
  "a o as os e de da do das dos em no na nos nas um uma uns umas por para pra com sem que se ao aos sobre entre ou meu minha qual quais como".split(
    " ",
  ),
);

/**
 * Reduz uma palavra a uma forma simples para a busca encontrar singular e plural
 * ("planos" → "plano", "tributários" → "tributario", "ações" → "aca").
 */
export function stem(word: string): string {
  let w = word;
  if (w.length > 4 && w.endsWith("oes")) w = w.slice(0, -3) + "a";
  else if (w.length > 4 && w.endsWith("aes")) w = w.slice(0, -3) + "a";
  else if (w.length > 4 && w.endsWith("ais")) w = w.slice(0, -2);
  else if (w.length > 4 && w.endsWith("eis")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s")) w = w.slice(0, -1);
  if (w.length >= 4 && w.endsWith("ao")) w = w.slice(0, -2) + "a";
  return w;
}

/** Palavras relevantes de uma busca, já normalizadas e reduzidas. */
export function searchWords(query: string): string[] {
  return normalizeSearch(query)
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !STOPWORDS.has(w))
    .map(stem);
}

/** Texto indexado para busca: palavras normalizadas e reduzidas, separadas por espaço. */
export function indexText(text: string): string {
  return ` ${normalizeSearch(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(stem)
    .join(" ")} `;
}

/** Quantas palavras da busca aparecem (como início de palavra) no texto indexado. */
export function countMatches(indexed: string, words: string[]): number {
  return words.filter((w) => indexed.includes(` ${w}`)).length;
}
