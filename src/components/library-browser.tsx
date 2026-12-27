import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Gavel, Scale, Search, X } from "lucide-react";

import { areas, blogAreas, retiredAreas, type Article } from "@/lib/blog-meta";
import {
  getTopic,
  searchLaws,
  searchLibrary,
  suggestLibrary,
  textMatchesTopic,
  topics,
} from "@/lib/library-search";
import {
  decisionMatchesKind,
  searchDecisions,
  type Decision,
  type DecisionsResult,
} from "@/lib/decisions";
import { searchNewLaws, type Law, type LawsResult } from "@/lib/laws";
import { searchPrecedents, type Precedent } from "@/lib/precedents";
import { radarForArea, radarMatchesKind, searchRadar, type RadarItem } from "@/lib/radar";
import { indexText, searchWords } from "@/lib/text";
import { ArticleCard } from "./blog-shell";
import { legalItems, RadarCard, useRadar } from "./official-radar";
import { Button } from "./ui/button";

const KINDS = ["Análise", "Jurisprudência", "Súmula", "Tese"] as const;

const DECISIONS_PAGE = 6;
const LAWS_PAGE = 6;

/** Decisões recentes do STJ por área (Informativo de Jurisprudência, lido pelo servidor). */
function useDecisions() {
  return useQuery({
    queryKey: ["stj-decisions"],
    queryFn: async (): Promise<DecisionsResult> => {
      const res = await fetch("/api/public/decisoes");
      if (!res.ok) throw new Error("decisões indisponíveis");
      return res.json();
    },
    staleTime: 30 * 60 * 1000,
    retry: 1,
  });
}

/** Leis e decretos dos últimos 12 meses por área (quadros do Planalto, lidos pelo servidor). */
function useLaws() {
  return useQuery({
    queryKey: ["planalto-laws"],
    queryFn: async (): Promise<LawsResult> => {
      const res = await fetch("/api/public/leis");
      if (!res.ok) throw new Error("leis indisponíveis");
      return res.json();
    },
    staleTime: 30 * 60 * 1000,
    retry: 1,
  });
}

const selectClass =
  "mt-2 w-full min-w-0 rounded-lg border border-input bg-card p-3 text-base pointer-fine:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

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
  const areaName = blogAreas.find((a) => a.slug === selectedArea)?.name;
  const laws = useMemo(
    () => searchLaws(words, selectedArea || undefined).slice(0, 6),
    [words, selectedArea],
  );
  const precedentHits = useMemo(
    () =>
      searchPrecedents({
        words,
        area: selectedArea || undefined,
        topic: selectedTopic || undefined,
        kind,
      }),
    [words, selectedArea, selectedTopic, kind],
  );
  const decisions = useDecisions();
  const decisionHits = useMemo(() => {
    const t = selectedTopic ? getTopic(selectedTopic) : undefined;
    return searchDecisions(
      (decisions.data?.items ?? []).filter((d) => decisionMatchesKind(d, kind)),
      {
        words,
        ...(selectedArea ? { area: selectedArea } : {}),
        ...(t ? { matches: (text: string) => textMatchesTopic(text, t) } : {}),
      },
    );
  }, [decisions.data, words, selectedArea, selectedTopic, kind]);
  const newLaws = useLaws();
  const newLawHits = useMemo(() => {
    const t = selectedTopic ? getTopic(selectedTopic) : undefined;
    return searchNewLaws(newLaws.data?.items ?? [], {
      words,
      ...(selectedArea ? { area: selectedArea } : {}),
      ...(t ? { matches: (text: string) => textMatchesTopic(text, t) } : {}),
    });
  }, [newLaws.data, words, selectedArea, selectedTopic]);
  // "Ver mais" vale para a pesquisa atual; ao mudar os filtros, a lista volta ao começo.
  const filterKey = `${query}|${selectedArea}|${selectedTopic}|${kind}`;
  const [more, setMore] = useState({ key: "", count: DECISIONS_PAGE });
  const decisionLimit = more.key === filterKey ? more.count : DECISIONS_PAGE;
  const [moreLaws, setMoreLaws] = useState({ key: "", count: LAWS_PAGE });
  const lawLimit = moreLaws.key === filterKey ? moreLaws.count : LAWS_PAGE;
  const showDecisions = !kind || kind === "Jurisprudência" || kind === "Tese";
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
              placeholder="Ex.: plano de saúde, ICMS, aposentadoria…"
              className="w-full min-w-0 bg-transparent py-3 outline-none text-base text-ellipsis pointer-fine:text-sm"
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
              <optgroup label="Outros temas do blog">
                {retiredAreas.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.name}
                  </option>
                ))}
              </optgroup>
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
            : blogAreas.map((a) => (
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
              abaixo súmulas, teses, novidades oficiais e a legislação.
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

      {kind !== "Análise" && (
        <section aria-labelledby="lib-precedentes">
          <SectionTitle id="lib-precedentes" step={2} count={precedentHits.length}>
            Súmulas, teses e decisões do STF e do STJ
          </SectionTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Texto oficial do enunciado ou da tese, com link para a fonte do tribunal. Súmulas
            vinculantes e teses de repercussão geral ou de recursos repetitivos aparecem primeiro.
          </p>
          {precedentHits.length > 0 ? (
            <ul className="mt-4 grid gap-4 lg:grid-cols-2">
              {precedentHits.slice(0, 8).map((p) => (
                <li key={p.id}>
                  <PrecedentCard item={p} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              Nenhuma súmula ou tese da seleção do escritório tem essas palavras. Tente outra
              palavra ou limpe os filtros.
            </p>
          )}
          {precedentHits.length > 8 && (
            <p className="mt-3 text-sm text-muted-foreground">
              Mostrando 8 de {precedentHits.length}. Escolha uma subárea ou pesquise para ver os
              demais.
            </p>
          )}
        </section>
      )}

      {showDecisions && (
        <section aria-labelledby="lib-decisoes">
          <SectionTitle id="lib-decisoes" step={3} count={decisionHits.length}>
            Decisões recentes do STJ
          </SectionTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Lidas automaticamente do Informativo de Jurisprudência, publicação oficial do tribunal
            {decisions.data?.editions[0]
              ? ` (última edição: nº ${decisions.data.editions[0]})`
              : ""}
            . O texto é do STJ, não do escritório.
          </p>
          {decisions.isPending ? (
            <p role="status" className="mt-4 text-sm text-muted-foreground">
              Carregando decisões do STJ…
            </p>
          ) : decisionHits.length > 0 ? (
            <>
              <ul className="mt-4 grid gap-4 lg:grid-cols-2">
                {decisionHits.slice(0, decisionLimit).map((d) => (
                  <li key={d.id}>
                    <DecisionCard item={d} />
                  </li>
                ))}
              </ul>
              {decisionHits.length > decisionLimit && (
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setMore({ key: filterKey, count: decisionLimit + DECISIONS_PAGE })}
                >
                  Ver mais decisões
                </Button>
              )}
            </>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              {decisions.isError || !decisions.data?.items.length
                ? "O site do STJ não respondeu agora. Tente novamente em alguns minutos."
                : "Nenhuma decisão dos últimos informativos com esses filtros."}
            </p>
          )}
        </section>
      )}

      {!kind && (
        <section aria-labelledby="lib-leis-novas">
          <SectionTitle id="lib-leis-novas" step={4} count={newLawHits.length}>
            Leis e decretos novos
          </SectionTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Normas federais dos últimos 12 meses, lidas automaticamente do site do Planalto. O texto
            é a ementa oficial.
            {newLaws.data?.missing.length && newLaws.data.items.length
              ? " Uma parte da lista não carregou agora e será lida de novo em alguns minutos."
              : ""}
          </p>
          {newLaws.isPending ? (
            <p role="status" className="mt-4 text-sm text-muted-foreground">
              Carregando leis e decretos…
            </p>
          ) : newLawHits.length > 0 ? (
            <>
              <ul className="mt-4 grid gap-4 lg:grid-cols-2">
                {newLawHits.slice(0, lawLimit).map((l) => (
                  <li key={l.url}>
                    <LawCard item={l} />
                  </li>
                ))}
              </ul>
              {newLawHits.length > lawLimit && (
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setMoreLaws({ key: filterKey, count: lawLimit + LAWS_PAGE })}
                >
                  Ver mais leis e decretos
                </Button>
              )}
            </>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              {newLaws.isError || !newLaws.data?.items.length
                ? "O site do Planalto não respondeu agora. Tente novamente em alguns minutos."
                : "Nenhuma lei ou decreto dos últimos 12 meses com esses filtros."}
            </p>
          )}
        </section>
      )}

      <section aria-labelledby="lib-novidades">
        <SectionTitle id="lib-novidades" step={5} count={radarHits.length}>
          Novidades oficiais
        </SectionTitle>
        <p className="mt-1 text-sm text-muted-foreground">
          {radarIsStj
            ? "Sem notícia recente desta área. Veja os últimos informativos de jurisprudência do STJ, atualizados automaticamente."
            : radarIsLatest
              ? `Mais recentes${areaName ? ` de ${areaName}` : ""}, atualizadas automaticamente a cada 30 minutos (STJ, Banco Central, Câmara, Senado e Agência Brasil).`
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
          <SectionTitle id="lib-leis" step={6} count={laws.length}>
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
                      {blogAreas.find((a) => a.slug === l.area)?.name} · Planalto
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

const KIND_LABEL: Record<Precedent["kind"], string> = {
  Súmula: "Súmula",
  "Súmula vinculante": "Súmula vinculante",
  Tese: "Tese vinculante",
};

function formatDate(iso?: string) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function PrecedentCard({ item }: { item: Precedent }) {
  const date = formatDate(item.date);
  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-gold/15 px-2.5 py-1 font-medium text-gold-deep">
          {KIND_LABEL[item.kind]}
        </span>
        <span className="font-medium text-ink">{item.court}</span>
        {date && <span className="text-muted-foreground">· julgado em {date}</span>}
      </div>
      <h3 className="mt-3 flex items-start gap-2 text-lg text-ink">
        <Gavel aria-hidden className="mt-1 size-4 shrink-0 text-gold-deep" />
        <span>
          {item.label}
          {item.case && (
            <span className="block font-sans text-xs font-normal text-muted-foreground">
              {item.case}
            </span>
          )}
        </span>
      </h3>
      <blockquote className="mt-3 border-l-2 border-gold/60 pl-3 text-sm leading-relaxed text-ink">
        “{item.text}”
      </blockquote>
      {item.facts && (
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="font-medium text-ink">Caso concreto: </span>
          {item.facts}
        </p>
      )}
      <a
        href={item.url}
        target="_blank"
        rel="noreferrer"
        className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-gold-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Ver no site do {item.court}
        <ArrowUpRight aria-hidden className="size-4" />
      </a>
    </article>
  );
}

function DecisionCard({ item }: { item: Decision }) {
  const date = formatDate(item.judged);
  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-gold/15 px-2.5 py-1 font-medium text-gold-deep">
          {item.qualified ?? "Decisão"}
        </span>
        <span className="font-medium text-ink">STJ{item.panel ? ` · ${item.panel}` : ""}</span>
        {date && <span className="text-muted-foreground">· julgado em {date}</span>}
      </div>
      <h3 className="mt-3 font-sans text-sm font-medium text-ink">{item.case}</h3>
      <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{item.theme}</p>
      <blockquote className="mt-3 border-l-2 border-gold/60 pl-3 text-sm leading-relaxed text-ink">
        <p className="line-clamp-[10]">{item.thesis}</p>
      </blockquote>
      <a
        href={item.url}
        target="_blank"
        rel="noreferrer"
        className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-gold-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Ler no Informativo {item.edition} do STJ
        <span className="sr-only"> (abre em nova aba)</span>
        <ArrowUpRight aria-hidden className="size-4" />
      </a>
    </article>
  );
}

function LawCard({ item }: { item: Law }) {
  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-gold/15 px-2.5 py-1 font-medium text-gold-deep">
          {item.kind}
        </span>
        {item.status && <span className="text-muted-foreground">{item.status}</span>}
      </div>
      <h3 className="mt-3 font-sans text-sm font-medium text-ink">{item.name}</h3>
      <p className="mt-1 line-clamp-6 text-sm leading-relaxed text-muted-foreground">
        {item.summary}
      </p>
      <a
        href={item.url}
        target="_blank"
        rel="noreferrer"
        className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-gold-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Ler no site do Planalto
        <span className="sr-only"> (abre em nova aba)</span>
        <ArrowUpRight aria-hidden className="size-4" />
      </a>
    </article>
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
