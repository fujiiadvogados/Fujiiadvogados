import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import type { Area } from "@/lib/areas";
import { areaIcon } from "@/lib/area-icons";
import { AreaLatest, radarAreasForSite } from "./official-radar";

type AreaCardProps = {
  area: Area;
  /**
   * "compact" (página inicial): sem foto, subáreas resumidas numa linha.
   * "full" (página de áreas): com foto e lista completa de subáreas.
   */
  variant?: "compact" | "full";
  /**
   * Cartão que fecha a grade ocupando a linha inteira (ver `areaGridSpan`):
   * a partir de 768 px fica na horizontal, para não deixar espaço vazio ao lado.
   */
  wide?: boolean;
  className?: string;
};

export function AreaCard({ area, variant = "full", wide = false, className = "" }: AreaCardProps) {
  const titleId = `area-card-${area.slug}`;
  const isCompact = variant === "compact";
  const Icon = areaIcon(area.slug);

  return (
    <article
      aria-labelledby={titleId}
      className={`card-lift group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card ${
        wide ? "md:flex-row" : ""
      } ${className}`}
    >
      {!isCompact && (
        <img
          src={area.image}
          alt=""
          loading="lazy"
          decoding="async"
          width={1200}
          height={800}
          className={`aspect-[3/2] w-full object-cover ${
            wide ? "md:aspect-auto md:h-auto md:w-2/5 md:shrink-0 lg:w-1/3" : ""
          }`}
        />
      )}

      <div
        className={`flex flex-1 flex-col p-6 sm:p-7 ${
          wide
            ? isCompact
              ? "md:grid md:grid-cols-2 md:gap-x-10 md:p-8"
              : "md:p-8 lg:grid lg:grid-cols-2 lg:gap-x-10"
            : ""
        }`}
      >
        <div className={wide ? "md:col-start-1" : "contents"}>
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-xl border border-gold/40 bg-background text-gold-ink transition-colors group-hover:bg-gold-soft"
            >
              <Icon className="size-5" />
            </span>
            <h3 id={titleId} className="text-2xl leading-tight text-primary">
              {area.title}
            </h3>
          </div>
          <div aria-hidden="true" className="mt-3 h-px w-10 bg-gold/80" />
          <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground">
            {area.promise}
          </p>
        </div>

        <div
          className={
            wide
              ? isCompact
                ? "flex flex-col md:col-start-2 md:row-start-1"
                : "flex flex-1 flex-col lg:col-start-2 lg:row-start-1"
              : "contents"
          }
        >
          {isCompact ? (
            <p className="mt-4 text-[0.8125rem] leading-relaxed text-foreground/80">
              <span className="sr-only">Subáreas: </span>
              {area.subareas.join(" · ")}
            </p>
          ) : (
            <ul
              className={`mt-5 space-y-2 border-t border-border pt-5 text-sm leading-snug text-foreground/85 ${
                wide ? "lg:mt-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8" : ""
              }`}
            >
              {area.subareas.map((s) => (
                <li key={s} className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-[0.55em] h-px w-3 shrink-0 bg-gold" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          )}

          <AreaLatest area={radarAreasForSite(area.slug)} />

          <div className={`mt-auto pt-6 ${wide ? "md:pt-5" : ""}`}>
            <Link
              to="/areas/$slug"
              params={{ slug: area.slug }}
              aria-label={`Conheça a área: ${area.title}`}
              className="inline-flex min-h-11 items-center gap-1.5 text-xs tracking-[0.14em] text-primary uppercase underline-offset-4 transition-colors group-hover:text-gold-ink hover:underline"
            >
              Conheça a área
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
