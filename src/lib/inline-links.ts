/**
 * Links internos no texto das análises, escritos como [texto](/blog/artigo/slug).
 * Só aceita endereços do próprio site (começando por "/"); fontes externas vão em officialSources.
 */
export type InlinePart = { text: string; href?: string };

const INLINE_LINK = /\[([^\]]+)\]\((\/[^\s)/][^\s)]*)\)/g;

export function parseInlineLinks(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_LINK)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push({ text: match[1] ?? "", href: match[2] ?? "/" });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

/** Texto sem a marcação dos links, para a busca. */
export const plainText = (text: string) => text.replace(INLINE_LINK, "$1");
