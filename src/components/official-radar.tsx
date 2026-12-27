import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";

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
      <h2 id={`radar-${key}`} className="text-3xl text-ink">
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

/** Painel do início do blog: as atualizações mais recentes. As de cada área ficam na página dela. */
export function RadarPanel() {
  const { data, isPending, isError } = useRadar();
  const items = useMemo(() => radarForArea(legalItems(data?.items ?? [])).slice(0, 6), [data]);

  return (
    <section aria-labelledby="radar-oficial" className="mx-auto mt-20 max-w-6xl px-5">
      <h2 id="radar-oficial" className="text-4xl text-ink">
        Radar jurídico
      </h2>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        STJ, Banco Central, Câmara dos Deputados, Senado e Agência Brasil. Atualizado
        automaticamente a cada 30 minutos; cada item abre a publicação original.
        <RadarChecked data={data} />
      </p>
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
            Nenhuma publicação oficial recente.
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
