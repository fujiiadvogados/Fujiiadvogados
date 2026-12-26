import { ExternalLink, Landmark } from "lucide-react";

import { formatDate, lastRevisionDate, type Article } from "@/lib/blog-meta";
import { articleSources, sourceHost } from "@/lib/official-sources";
import { EMAIL } from "@/lib/site";

/** Referências citadas e links para as fontes oficiais, no fim de cada análise. */
export function ArticleSources({ article }: { article: Article }) {
  const { links, fromArea } = articleSources(article);
  return (
    <section
      aria-labelledby="fontes-oficiais"
      className="mt-12 border border-border bg-secondary p-6"
    >
      <h2 id="fontes-oficiais" className="flex items-center gap-3 text-2xl text-ink">
        <Landmark aria-hidden className="size-5 shrink-0 text-gold-deep" />
        Fontes oficiais
      </h2>
      <p className="mt-2 text-sm text-secondary-foreground">
        {fromArea
          ? "Legislação oficial desta área para consulta."
          : "Consulte o texto original publicado pelos tribunais e órgãos públicos."}
      </p>
      <ul className="mt-4 text-sm">
        {links.map((source) => (
          <li key={source.url} className="border-t border-border">
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-between gap-3 py-2.5 text-gold-deep"
            >
              <span className="min-w-0">
                <span className="underline underline-offset-4">{source.label}</span>
                <span className="block text-xs text-muted-foreground">
                  {sourceHost(source.url)}
                </span>
                <span className="sr-only"> (abre em nova aba)</span>
              </span>
              <ExternalLink aria-hidden className="size-4 shrink-0" />
            </a>
          </li>
        ))}
      </ul>
      {article.references.length > 0 && (
        <>
          <h3 className="mt-6 text-lg text-ink">Referências citadas</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-secondary-foreground">
            {article.references.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** Rodapé informativo da análise: datas, caráter informativo e canal para correções. */
export function ArticleNotice({ article }: { article: Article }) {
  const updated = lastRevisionDate(article);
  return (
    <footer className="mt-6 border-t border-border pt-6 text-sm leading-relaxed text-muted-foreground">
      <p>
        <strong className="font-semibold text-ink">Conteúdo informativo.</strong> Publicado em{" "}
        {formatDate(article.date)}
        {updated && <> e atualizado em {formatDate(updated)}</>}. Esta análise não é consulta nem
        parecer jurídico e não promete resultado: leis e decisões podem mudar, e cada caso exige
        análise individual. Em caso de divergência, prevalece o texto da fonte oficial.
      </p>
      <p className="mt-2">
        Encontrou uma informação desatualizada? Escreva para{" "}
        <a href={`mailto:${EMAIL}`} className="text-gold-deep underline underline-offset-4">
          {EMAIL}
        </a>
        .
      </p>
    </footer>
  );
}
