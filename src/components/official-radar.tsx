import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Radio } from "lucide-react";

import { areas } from "@/lib/content";
import { areaIcon } from "@/lib/area-icons";
import { getTopic, textMatchesTopic } from "@/lib/library-search";
import { radarForArea, type RadarItem, type RadarResult } from "@/lib/radar";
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
    staleTime: 30 * 60 * 1000,
    retry: 1,
  });
}

function formatRadarDate(date: string) {
  const t = Date.parse(date);
  return Number.isNaN(t)
    ? ""
    : new Date(t).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

export function RadarCard({ item }: { item: RadarItem }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noreferrer"
      className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex flex-wrap items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-gold-deep">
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
export function AreaRadar({
  area,
  topic,
  limit = 6,
}: {
  area: string;
  topic?: string;
  limit?: number;
}) {
  const { data, isPending, isError } = useRadar();
  const items = useMemo(() => {
    let list = radarForArea(data?.items ?? [], area);
    const t = topic ? getTopic(topic) : undefined;
    if (t) list = list.filter((i) => textMatchesTopic(indexText(i.title), t));
    return list.slice(0, limit);
  }, [data, area, topic, limit]);

  return (
    <section aria-labelledby={`radar-${area}`} className="mt-16">
      <div className="flex items-center gap-3">
        <Radio aria-hidden className="size-5 text-gold" />
        <p className="eyebrow">Atualização automática</p>
      </div>
      <h2 id={`radar-${area}`} className="mt-3 text-3xl text-ink">
        Novidades oficiais
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Leis, decisões e notícias publicadas por tribunais, Congresso e órgãos públicos, atualizadas
        a cada 30 minutos. São fontes oficiais, não análises do escritório.
      </p>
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
    () => radarForArea(data?.items ?? [], area || undefined).slice(0, 9),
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
        STJ, Câmara dos Deputados, Senado e Agência Brasil. Atualizado automaticamente; cada item
        abre a publicação original.
      </p>
      <div
        role="group"
        aria-label="Filtrar por área"
        className="mt-6 flex gap-2 overflow-x-auto pb-2"
      >
        {[{ slug: "", short: "Todas" }, ...areas].map((a) => {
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
