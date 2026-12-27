import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import type { Area } from "@/lib/areas";
import { areaIcon } from "@/lib/area-icons";

type AreaCardProps = {
  area: Area;
  /**
   * Cartão que fecha a grade ocupando a linha inteira (ver `areaGridSpan`):
   * a partir de 768 px fica na horizontal, para não deixar espaço vazio ao lado.
   */
  wide?: boolean;
  /** Cartão visível ao abrir a página: a foto carrega na hora, sem esperar a rolagem. */
  eager?: boolean;
  className?: string;
};

export function AreaCard({ area, wide = false, eager = false, className = "" }: AreaCardProps) {
  return wide ? (
    <WideAreaCard area={area} eager={eager} className={className} />
  ) : (
    <GridAreaCard area={area} eager={eager} className={className} />
  );
}

type PartProps = {
  area: Area;
  eager: boolean;
  className: string;
};

const PHOTO_SIZES = "(min-width: 1024px) 26rem, (min-width: 640px) 50vw, 90vw";

function CardTitle({ area }: { area: Area }) {
  const Icon = areaIcon(area.slug);
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="grid size-11 shrink-0 place-items-center rounded-xl border border-gold/40 bg-background text-gold-ink transition-colors group-hover:bg-gold-soft"
      >
        <Icon className="size-5" />
      </span>
      <h3
        id={`area-card-${area.slug}`}
        className="text-2xl leading-tight text-balance text-primary"
      >
        {area.title}
      </h3>
    </div>
  );
}

function Subareas({ area, className = "" }: { area: Area; className?: string }) {
  return (
    <ul className={`space-y-2 text-sm leading-snug text-foreground/85 ${className}`}>
      {area.subareas.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}

function AreaLink({ area }: { area: Area }) {
  return (
    <Link
      to="/areas/$slug"
      params={{ slug: area.slug }}
      aria-label={`Ver a área: ${area.title}`}
      className="inline-flex min-h-11 items-center gap-1.5 text-xs tracking-[0.14em] text-primary uppercase underline-offset-4 transition-colors group-hover:text-gold-ink hover:underline"
    >
      Ver a área
      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </Link>
  );
}

/**
 * Cartão comum da grade. Usa subgrid: foto, título, texto, subáreas e link ocupam cada um uma
 * linha da grade-mãe (5 por cartão), então as partes ficam alinhadas entre os cartões da mesma
 * linha e o espaço livre não se acumula num ponto só do cartão.
 */
function GridAreaCard({ area, eager, className }: PartProps) {
  return (
    <article
      aria-labelledby={`area-card-${area.slug}`}
      className={`card-lift group grid grid-rows-subgrid gap-y-0 overflow-hidden rounded-xl border border-border bg-card row-span-5 ${className}`}
    >
      <img
        src={area.image}
        srcSet={area.imageSrcSet}
        sizes={PHOTO_SIZES}
        alt=""
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        width={1200}
        height={800}
        className="aspect-[3/2] w-full object-cover"
      />
      <div className="px-6 pt-6 sm:px-7 sm:pt-7">
        <CardTitle area={area} />
        <div aria-hidden="true" className="mt-3 h-px w-10 bg-gold/80" />
      </div>
      <p className="px-6 pt-3 text-sm leading-relaxed text-pretty text-muted-foreground sm:px-7">
        {area.promise}
      </p>
      <div className="px-6 sm:px-7">
        <Subareas area={area} className="mt-5 border-t border-border pt-5" />
      </div>
      <div className="self-end px-6 pt-5 pb-5 sm:px-7 sm:pb-6">
        <AreaLink area={area} />
      </div>
    </article>
  );
}

/** Cartão que fecha a grade ocupando a linha inteira, na horizontal a partir de 768 px. */
function WideAreaCard({ area, eager, className }: PartProps) {
  return (
    <article
      aria-labelledby={`area-card-${area.slug}`}
      className={`card-lift group flex flex-col overflow-hidden rounded-xl border border-border bg-card md:flex-row ${className}`}
    >
      <img
        src={area.image}
        srcSet={area.imageSrcSet}
        sizes={PHOTO_SIZES}
        alt=""
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        width={1200}
        height={800}
        className="aspect-[3/2] w-full object-cover md:aspect-auto md:h-auto md:w-2/5 md:shrink-0 lg:w-1/3"
      />
      <div className="flex flex-1 flex-col p-6 sm:p-7 md:p-8 lg:grid lg:grid-cols-2 lg:gap-x-10">
        <div>
          <CardTitle area={area} />
          <div aria-hidden="true" className="mt-3 h-px w-10 bg-gold/80" />
          <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground">
            {area.promise}
          </p>
        </div>
        <div className="flex flex-1 flex-col lg:col-start-2">
          <Subareas
            area={area}
            className="mt-5 border-t border-border pt-5 lg:mt-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
          />
          <div className="mt-auto pt-5">
            <AreaLink area={area} />
          </div>
        </div>
      </div>
    </article>
  );
}
