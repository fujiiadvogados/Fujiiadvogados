import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Radio } from "lucide-react";

import { blogAreas } from "@/lib/blog-meta";
import { areaIcon } from "@/lib/area-icons";
import { getTopic, textMatchesTopic } from "@/lib/library-search";
import {
  radarForArea,
  radarRefetchDelay,
  silentSources,
  type RadarItem,
  type RadarResult,
} from "@/lib/radar";
import { indexText } from "@/lib/text";
import { COURT_REPOSITORIES, OFFICIAL_LINKS } from "@/lib/official-sources";

export function useRadar() {
  return useQuery({
    queryKey: ["official-radar"],
    queryFn: async (): Promise<RadarResult> => {
      const res = await fetch("/api/public/radar");
      if (!res.ok) throw new Error("radar indisponível");
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
    // Página aberta: busca a leitura nova sozinha, no ritmo de 30 min.
    refetchInterval: ({ state }) => radarRefetchDelay(state.data?.checkedAt, state.dataUpdateCount),
    retry: 1,
  });
}

function formatRadarDate(date: string) {
  const t = Date.parse(date);
  return Number.isNaN(t)
    ? ""
    : new Date(t).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

/** "hoje às 20:31", "ontem às 9:05" ou "11 de dez. às 18:00", no fuso de Brasília. */
export function formatCheckedAt(iso: string) {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const tz = "America/Sao_Paulo";
  const day = (d: number) => new Date(d).toLocaleDateString("pt-BR", { timeZone: tz });
  const hour = new Date(t).toLocaleTimeString("pt-BR", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
  });
  if (day(t) === day(Date.now())) return `hoje às ${hour}`;
  if (day(t) === day(Date.now() - 86400000)) return `ontem às ${hour}`;
  const date = new Date(t).toLocaleDateString("pt-BR", {
    timeZone: tz,
    day: "numeric",
    month: "short",
  });
  return `${date} às ${hour}`;
}

/** Itens com alguma área do blog: o que tem relevância jurídica para o escritório. */
export function legalItems(items: RadarItem[]) {
  return items.filter((i) => i.areas.length > 0 || i.kind === "Jurisprudência");
}

export function RadarCard({ item }: { item: RadarItem }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noreferrer"
      className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-gold-deep">
        {item.source}
        {item.kind === "Jurisprudência" && (
          <span className="rounded-full bg-gold/15 px-2 py-0.5 tracking-normal normal-case">
            Jurisprudência
          </span>
        )}
      </span>
      <span className="mt-2 flex-1 text-base leading-snug text-ink group-hover:text-gold-deep">
        {item.title}
        <ExternalLink aria-hidden className="ml-1 inline size-3.5 align-baseline opacity-60" />
        <span className="sr-only"> (abre o site oficial em nova aba)</span>
      </span>
      <time className="mt-3 text-xs text-muted-foreground">
        {formatRadarDate(item.date) || "Data não informada"}
      </time>
    </a>
  );
}

/** Hora da última leitura e, se houver, quem não respondeu nela. */
function RadarChecked({ data }: { data: RadarResult | undefined }) {
  if (!data?.checkedAt) return null;
  const silent = silentSources(data.sources);
  return (
    <>
      {" "}
      Última verificação: {formatCheckedAt(data.checkedAt)}.
      {silent.length > 0 && <> Sem resposta nesta leitura: {silent.join(", ")}.</>}
    </>
  );
}

function RadarSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando atualizações oficiais"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 3 }, (_, i) => (
        <div
          key={i}
          className="h-32 animate-pulse rounded-xl border border-border bg-secondary/60"
        />
      ))}
    </div>
  );
}

/**
 * Atualizações oficiais de uma área (ou subárea), lidas automaticamente dos
 * feeds de tribunais, Congresso e governo.
 */
/** Itens de uma ou mais áreas (o site junta Agrário e Agronegócio numa página só). */
function itemsForAreas(items: RadarItem[], area: string | string[]) {
  const wanted = Array.isArray(area) ? area : [area];
  return radarForArea(items.filter((i) => i.areas.some((a) => wanted.includes(a))));
}

export function AreaRadar({
  area,
  topic,
  limit = 6,
  className = "mt-12",
}: {
  area: string | string[];
  topic?: string;
  limit?: number;
  className?: string;
}) {
  const { data, isPending, isError } = useRadar();
  const key = Array.isArray(area) ? area.join("-") : area;
  const { items, fallback } = useMemo(() => {
    let list = itemsForAreas(data?.items ?? [], area);
    const t = topic ? getTopic(topic) : undefined;
    if (t) list = list.filter((i) => textMatchesTopic(indexText(i.title), t));
    if (list.length) return { items: list.slice(0, limit), fallback: false };
    // Sem novidade específica: mostra os informativos de jurisprudência mais recentes do STJ,
    // que cobrem todas as áreas, para a página nunca ficar parada.
    const juris = radarForArea(data?.items ?? []).filter((i) => i.kind === "Jurisprudência");
    return { items: juris.slice(0, Math.min(limit, 3)), fallback: juris.length > 0 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, key, topic, limit]);

  return (
    <section aria-labelledby={`radar-${key}`} className={className}>
      <div className="flex items-center gap-3">
        <Radio aria-hidden className="size-5 text-gold" />
        <p className="eyebrow">Atualização automática</p>
      </div>
      <h2 id={`radar-${key}`} className="mt-3 text-3xl text-ink">
        Novidades oficiais
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Leis, decisões e notícias publicadas por tribunais, Congresso e órgãos públicos, atualizadas
        a cada 30 minutos. São fontes oficiais, não análises do escritório.
        <RadarChecked data={data} />
      </p>
      {fallback && (
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Sem notícia específica deste tema nos últimos dias. Veja os informativos de jurisprudência
          mais recentes do STJ.
        </p>
      )}
      <div className="mt-6">
        {isPending ? (
          <RadarSkeleton />
        ) : isError ? (
          <p className="rounded-xl border border-border bg-secondary/50 p-5 text-sm text-muted-foreground">
            As fontes oficiais não responderam agora. Tente novamente em alguns minutos.
          </p>
        ) : items.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((i) => (
              <RadarCard key={i.url} item={i} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-border bg-secondary/50 p-5 text-sm text-muted-foreground">
            Nenhuma publicação oficial recente sobre este tema. Consulte a legislação e os
            repositórios abaixo.
          </p>
        )}
      </div>
    </section>
  );
}

/** Painel do início do blog: todas as atualizações, com filtro por área. */
export function RadarPanel() {
  const { data, isPending, isError } = useRadar();
  const [area, setArea] = useState("");
  const items = useMemo(
    () => radarForArea(legalItems(data?.items ?? []), area || undefined).slice(0, 9),
    [data, area],
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const i of data?.items ?? []) for (const a of i.areas) c[a] = (c[a] ?? 0) + 1;
    return c;
  }, [data]);

  return (
    <section aria-labelledby="radar-oficial" className="mx-auto mt-20 max-w-6xl px-5">
      <div className="flex items-center gap-3">
        <Radio aria-hidden className="size-5 text-gold" />
        <p className="eyebrow">Direto das fontes oficiais</p>
      </div>
      <h2 id="radar-oficial" className="mt-3 text-4xl text-ink">
        Radar jurídico
      </h2>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        STJ, Banco Central, Câmara dos Deputados, Senado e Agência Brasil. Atualizado
        automaticamente a cada 30 minutos nas nove áreas; cada item abre a publicação original.
        <RadarChecked data={data} />
      </p>
      <div
        role="group"
        aria-label="Filtrar por área"
        className="mt-6 scroll-hint flex gap-2 pb-2 md:flex-wrap"
      >
        {[{ slug: "", short: "Todas" }, ...blogAreas].map((a) => {
          const Icon = a.slug ? areaIcon(a.slug) : Radio;
          const active = area === a.slug;
          return (
            <button
              key={a.slug || "todas"}
              type="button"
              aria-pressed={active}
              onClick={() => setArea(a.slug)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-gold/60"}`}
            >
              <Icon aria-hidden className="size-4" />
              {a.short}
              {a.slug && counts[a.slug] ? (
                <span className="text-xs opacity-70">{counts[a.slug]}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="mt-6">
        {isPending ? (
          <RadarSkeleton />
        ) : isError || !data?.items.length ? (
          <p className="rounded-xl border border-border bg-secondary/50 p-5 text-sm text-muted-foreground">
            As fontes oficiais não responderam agora. Tente novamente em alguns minutos.
          </p>
        ) : items.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((i) => (
              <RadarCard key={i.url} item={i} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-border bg-secondary/50 p-5 text-sm text-muted-foreground">
            Nenhuma publicação oficial recente nesta área.
          </p>
        )}
      </div>
    </section>
  );
}

/** Legislação e repositórios oficiais da área (links permanentes). */
export function OfficialLinks({ area }: { area: string }) {
  const links = [...(OFFICIAL_LINKS[area] ?? []), ...COURT_REPOSITORIES];
  return (
    <section aria-labelledby={`fontes-${area}`} className="mt-16">
      <p className="eyebrow">Consulta direta</p>
      <h2 id={`fontes-${area}`} className="mt-3 text-3xl text-ink">
        Legislação e jurisprudência oficiais
      </h2>
      <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
        {links.map((l) => (
          <li key={l.url}>
            <a
              href={l.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 border-t border-border py-3 text-sm text-foreground hover:text-gold-deep"
            >
              {l.label}
              <ExternalLink aria-hidden className="size-3.5 shrink-0 opacity-60" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Faixa do topo do blog: mostra quando o radar foi verificado e quantas novidades há. */
export function RadarStatus({ fallback }: { fallback: string }) {
  const { data } = useRadar();
  const items = data ? legalItems(data.items) : [];
  if (!data?.checkedAt || !items.length) return <>{fallback}</>;
  const week = Date.now() - 7 * 86400000;
  const recent = items.filter((i) => (Date.parse(i.date) || 0) >= week).length;
  return (
    <>
      Atualizado automaticamente {formatCheckedAt(data.checkedAt)} · {recent}{" "}
      {recent === 1 ? "novidade oficial" : "novidades oficiais"} nos últimos 7 dias
    </>
  );
}

/** Última novidade oficial da área, para os cartões de áreas. */
export function AreaLatest({ area }: { area: string | string[] }) {
  const { data, isPending } = useRadar();
  const key = Array.isArray(area) ? area.join("-") : area;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const list = useMemo(() => itemsForAreas(data?.items ?? [], area), [data, key]);
  if (isPending)
    return <span className="mt-4 block h-4 w-2/3 animate-pulse rounded bg-secondary" />;
  const latest = list[0];
  if (!latest) return null;
  return (
    <span className="mt-4 block border-t border-border pt-3 text-xs text-muted-foreground">
      <span className="font-medium text-gold-deep">
        {list.length} {list.length === 1 ? "novidade oficial" : "novidades oficiais"}
      </span>
      <span className="mt-1 line-clamp-2 block text-foreground/80">
        {formatRadarDate(latest.date)} · {latest.title}
      </span>
    </span>
  );
}

/** Áreas do blog/radar de uma área do site (desde 2026-12-23 os dois usam os mesmos slugs). */
export function radarAreasForSite(slug: string): string[] {
  return [slug];
}
