import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import { areas, type Article } from "@/lib/content";
import {
  getTopic,
  searchLibrary,
  suggestLibrary,
  textMatchesTopic,
  topics,
} from "@/lib/library-search";
import { radarMatchesKind, searchRadar } from "@/lib/radar";
import { indexText, searchWords } from "@/lib/text";
import { ArticleCard } from "./blog-shell";
import { RadarCard, useRadar } from "./official-radar";
import { Button } from "./ui/button";

const KINDS = ["Análise", "Jurisprudência", "Súmula", "Tese"] as const;

const selectClass =
  "mt-2 w-full min-w-0 rounded-lg border border-input bg-card p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function LibraryBrowser({
  articles,
  area = "",
  topic = "",
  initialQuery = "",
}: {
  articles: Article[];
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
  const suggestions = list.length
    ? []
    : suggestLibrary(articles, { ...filters, area: "", topic: "", kind: "" });
  const words = useMemo(() => searchWords(query), [query]);
  // As novidades oficiais seguem os mesmos filtros de área, subárea e tipo das análises.
  const radarHits = useMemo(() => {
    const t = selectedTopic ? getTopic(selectedTopic) : undefined;
    return searchRadar(radar.data?.items ?? [], words, selectedArea || undefined)
      .filter((i) => radarMatchesKind(i, kind))
      .filter((i) => !t || textMatchesTopic(indexText(i.title), t))
      .slice(0, 6);
  }, [radar.data, words, selectedArea, selectedTopic, kind]);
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
        <div className="flex items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {list.length} {list.length === 1 ? "análise encontrada" : "análises encontradas"}
            {words.length > 0 &&
              radarHits.length > 0 &&
              ` · ${radarHits.length} ${radarHits.length === 1 ? "novidade oficial" : "novidades oficiais"}`}
          </p>
          {filtered && (
            <Button variant="ghost" size="sm" onClick={reset}>
              <X className="size-4" />
              Limpar filtros
            </Button>
          )}
        </div>
      </div>

      {list.length > 0 && (
        <div className="grid gap-10 sm:grid-cols-2">
          {list.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      )}

      {!list.length && (
        <div className="rounded-2xl border border-dashed border-border p-6">
          <p className="text-ink">
            {articles.length
              ? "Ainda não há análise do escritório publicada com esses filtros."
              : "As análises aguardam revisão editorial do Dr. Domingos."}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Novas análises são publicadas após revisão. Veja abaixo as novidades oficiais e a
            legislação da área.
          </p>
          {suggestions.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium">Talvez você procure:</p>
              <div className="mt-4 grid gap-8 sm:grid-cols-2">
                {suggestions.slice(0, 4).map((a) => (
                  <ArticleCard key={a.slug} article={a} />
                ))}
              </div>
            </div>
          )}
          {filtered && (
            <Button variant="outline" size="sm" className="mt-6" onClick={reset}>
              Limpar filtros
            </Button>
          )}
        </div>
      )}

      {words.length > 0 && radarHits.length > 0 && (
        <div>
          <p className="text-sm font-medium">Nas fontes oficiais</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {radarHits.map((i) => (
              <RadarCard key={i.url} item={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
