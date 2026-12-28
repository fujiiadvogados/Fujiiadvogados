import { Link } from "@tanstack/react-router";

import { parseInlineLinks } from "@/lib/inline-links";

/** Parágrafo de análise com os links internos clicáveis. */
export function LinkedText({ text }: { text: string }) {
  return parseInlineLinks(text).map((part, i) =>
    part.href ? (
      <Link key={i} to={part.href} className="text-gold-deep underline underline-offset-4">
        {part.text}
      </Link>
    ) : (
      part.text
    ),
  );
}
