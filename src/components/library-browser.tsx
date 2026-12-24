import { useMemo, useState } from "react";
import { ArrowUpRight, Scale, Search, X } from "lucide-react";

import { areas, type Article } from "@/lib/content";
import {
  getTopic,
  searchLaws,
  searchLibrary,
  suggestLibrary,
  textMatchesTopic,
  topics,
} from "@/lib/library-search";
import { radarForArea, radarMatchesKind, searchRadar, type RadarItem } from "@/lib/radar";
import { indexText, searchWords } from "@/lib/text";
import { ArticleCard } from "./blog-shell";
import { legalItems, RadarCard, useRadar } from "./official-radar";
import { Button } from "./ui/button";

const KINDS = ["Análise", "Jurisprudência", "Súmula", "Tese"] as const;

const selectClass =
  "mt-2 w-full min-w-0 rounded-lg border border-input bg-card p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function LibraryBrowser({
  articles,
  area = "",
  topic = "",
  initialQuery = "",
  withLaws = true,
}: {
  articles: Article[];
  /** Mostra a legislação oficial (as páginas de área já têm a lista completa abaixo). */
  withLaws?: boolean;
  area?: string;
  topic?: string;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedArea, setArea] = useState(area);
  const [selectedTopic, setTopic] = useState(topic);
  const [kind, setKind] = useState("");
  const radar = useRadar();

  const filters = { query, area: selectedArea, topic: selectedTopic, kind };
  const list = searchLibrary(articles, filters);
  // Sugestões só da mesma área (quando escolhida), para não mostrar assunto sem relação.
  const suggestions = list.length
    ? []
    : suggestLibrary(articles, { ...filters, topic: "", kind: "" });
  const words = useMemo(() => searchWords(query), [query]);
  // As novidades oficiais seguem os mesmos filtros de área, subárea e tipo das análises.
  // Sem palavra digitada, mostra as mais recentes (da área escolhida, ou de todas).
  // Se a busca não acha nada nas fontes oficiais, mostra as novidades mais recentes da área.
  const { radarHits, radarIsLatest, radarIsStj } = useMemo(() => {
    const t = selectedTopic ? getTopic(selectedTopic) : undefined;
    const items = radar.data?.items ?? [];
    const refine = (list: RadarItem[]) =>
      list
        .filter((i) => radarMatchesKind(i, kind))
        .filter((i) => !t || textMatchesTopic(indexText(i.title), t));
    const latest = () => {
      const area = selectedArea || undefined;
      const inTopic = refine(radarForArea(legalItems(items), area));
      if (inTopic.length) return { list: inTopic, stj: false };
      const inArea = radarForArea(legalItems(items), area).filter((i) => radarMatchesKind(i, kind));
      // Área sem notícia recente: mostra os últimos informativos de jurisprudência do STJ.
      return inArea.length
        ? { list: inArea, stj: false }
        : { list: radarForArea(items.filter((i) => i.kind === "Jurisprudência")), stj: true };
    };
    const found = words.length ? refine(searchRadar(items, words, selectedArea || undefined)) : [];
    if (found.length)
      return { radarHits: found.slice(0, 6), radarIsLatest: false, radarIsStj: false };
    const { list, stj } = latest();
    return { radarHits: list.slice(0, 6), radarIsLatest: true, radarIsStj: stj };
  }, [radar.data, words, selectedArea, selectedTopic, kind]);
  const areaName = areas.find((a) => a.slug === selectedArea)?.name;
  const laws = useMemo(
    () => searchLaws(words, selectedArea || undefined).slice(0, 6),
    [words, selectedArea],
  );
  const areaTopics = topics.filter((t) => t.area === selectedArea);
  const filtered = Boolean(query || kind || selectedArea !== area || selectedTopic !== topic);

  function reset() {
    setQuery("");
    setArea(area);
    setTopic(topic);
    setKind("");
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4 rounded-2xl border border-border bg-card/60 p-5 shadow-sm sm:p-6">
        <label className="block text-sm font-medium">
          Pesquisar na biblioteca
          <div className="mt-2 flex items-center gap-3 rounded-lg border border-input bg-background px-3 focus-within:ring-2 focus-within:ring-ring">
            <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex.: plano de saude, ICMS, aposentadoria…"
              className="w-full min-w-0 bg-transparent py-3 outline-none"
            />
          </div>
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm">
            Área
            <select
              value={selectedArea}
              onChange={(e) => {
                setArea(e.target.value);
                setTopic("");
              }}
              className={selectClass}
            >
              <option value="">Todas as áreas</option>
              {areas.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Subárea
            <select
              value={selectedTopic}
              onChange={(e) => setTopic(e.target.value)}
              className={selectClass}
            >
              <option value="">Todas as subáreas</option>
              {topics
                .filter((t) => !selectedArea || t.area === selectedArea)
                .map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="text-sm">
            Publicação
            <select value={kind} onChange={(e) => setKind(e.target.value)} className={selectClass}>
              <option value="">Todos os tipos</option>
              {KINDS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Atalhos de pesquisa">
          {selectedArea
            ? areaTopics.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  aria-pressed={selectedTopic === t.slug}
                  onClick={() => setTopic(selectedTopic === t.slug ? "" : t.slug)}
                  className={`rounded-full border px-3 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    selectedTopic === t.slug
                      ? "border-gold bg-gold/15 text-ink"
                      : "border-border bg-background text-muted-foreground hover:border-gold/60 hover:text-ink"
                  }`}
                >
                  {t.name}
                </button>
              ))
            : areas.map((a) => (
                <button
                  key={a.slug}
                  type="button"
                  onClick={() => setArea(a.slug)}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-gold/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {a.short}
                </button>
              ))}
        </div>
        <div className="flex items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {list.length} {list.length === 1 ? "análise encontrada" : "análises encontradas"}
            {radarHits.length > 0 &&
              ` · ${radarHits.length} ${radarHits.length === 1 ? "novidade oficial" : "novidades oficiais"}${
                radarIsLatest && words.length ? " recentes" : ""
              }`}
            {withLaws &&
              laws.length > 0 &&
              ` · ${laws.length} ${laws.length === 1 ? "lei" : "leis"}`}
          </p>
          {filtered && (
            <Button variant="ghost" size="sm" onClick={reset}>
              <X className="size-4" />
              Limpar filtros
            </Button>
          )}
        </div>
      </div>

      <section aria-labelledby="lib-analises">
        <SectionTitle id="lib-analises" step={1} count={list.length}>
          Análises do escritório
        </SectionTitle>
        {list.length > 0 ? (
          <div className="mt-6 grid gap-10 sm:grid-cols-2">
            {list.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-border p-5 text-sm">
            <p className="text-ink">
              {articles.length
                ? `Ainda não há análise do escritório publicada${areaName ? ` em ${areaName}` : ""} com essa pesquisa.`
                : "As análises aguardam revisão editorial do Dr. Domingos."}
            </p>
            <p className="mt-1 text-muted-foreground">
              As análises são publicadas depois da revisão do Dr. Domingos. Enquanto isso, veja
              abaixo as novidades oficiais e a legislação.
            </p>
            {suggestions.length > 0 && (
              <div className="mt-6">
                <p className="font-medium">Análises próximas do que você buscou:</p>
                <div className="mt-4 grid gap-8 sm:grid-cols-2">
                  {suggestions.slice(0, 2).map((a) => (
                    <ArticleCard key={a.slug} article={a} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <section aria-labelledby="lib-novidades">
        <SectionTitle id="lib-novidades" step={2} count={radarHits.length}>
          Novidades oficiais
        </SectionTitle>
        <p className="mt-1 text-sm text-muted-foreground">
          {radarIsStj
            ? "Sem notícia recente desta área. Veja os últimos informativos de jurisprudência do STJ, atualizados automaticamente."
            : radarIsLatest
              ? `Mais recentes${areaName ? ` de ${areaName}` : ""}, atualizadas automaticamente a cada 30 minutos (STJ, Câmara, Senado e Agência Brasil).`
              : "Publicações oficiais que contêm as palavras pesquisadas."}
          {radarIsLatest &&
            !radarIsStj &&
            words.length > 0 &&
            " Nenhuma trazia exatamente as palavras pesquisadas."}
        </p>
        {radar.isPending ? (
          <p className="mt-4 text-sm text-muted-foreground">Carregando novidades oficiais…</p>
        ) : radarHits.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {radarHits.map((i) => (
              <RadarCard key={i.url} item={i} />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            Nenhuma novidade oficial desta área nos últimos dias.
          </p>
        )}
      </section>

      {withLaws && laws.length > 0 && (
        <section aria-labelledby="lib-leis">
          <SectionTitle id="lib-leis" step={3} count={laws.length}>
            Legislação oficial
          </SectionTitle>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {laws.map((l) => (
              <li key={`${l.area}-${l.url}`}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-sm transition-colors hover:border-gold/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Scale aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-deep" />
                  <span className="flex-1">
                    <span className="text-ink">{l.label}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {areas.find((a) => a.slug === l.area)?.name} · Planalto
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground group-hover:text-gold-deep"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function SectionTitle({
  id,
  step,
  count,
  children,
}: {
  id: string;
  step: number;
  count: number;
  children: string;
}) {
  return (
    <h2 id={id} className="flex items-baseline gap-3 border-t border-border pt-6 text-2xl text-ink">
      <span aria-hidden className="font-sans text-sm text-gold-deep">
        {step}.
      </span>
      {children}
      <span className="font-sans text-sm text-muted-foreground">({count})</span>
    </h2>
  );
}
