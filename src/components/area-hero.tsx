import { Link } from "@tanstack/react-router";

import { areaIcon } from "@/lib/area-icons";
import type { Area } from "@/lib/blog-meta";

export function AreaHero({
  area,
  title,
  description,
  eyebrow,
}: {
  area: Area;
  title: string;
  description: string;
  eyebrow: React.ReactNode;
}) {
  const Icon = areaIcon(area.slug);
  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-secondary/70 to-background">
      <div className="mx-auto max-w-6xl px-5 pt-14 pb-10">
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-gold/40 bg-card text-gold-deep shadow-sm">
            <Icon aria-hidden className="size-7" />
          </span>
          <div className="eyebrow">{eyebrow}</div>
        </div>
        <h1 className="mt-6 text-4xl leading-tight text-ink md:text-6xl break-words">{title}</h1>
        <div className="gold-rule mt-6 w-20" />
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{description}</p>
        <nav aria-label="Caminho" className="mt-6 text-xs text-muted-foreground">
          <Link to="/blog" className="hover:text-gold-deep">
            Blog
          </Link>{" "}
          ›{" "}
          <Link to="/blog/biblioteca" className="hover:text-gold-deep">
            Biblioteca
          </Link>{" "}
          ›{" "}
          <Link to="/blog/area/$slug" params={{ slug: area.slug }} className="hover:text-gold-deep">
            {area.name}
          </Link>
        </nav>
      </div>
    </section>
  );
}
