import { Link } from "@tanstack/react-router";
import { ArrowRight, Building2, Tractor, UsersRound, type LucideIcon } from "lucide-react";

import { ContactForm } from "@/components/contact-form";
import { areaIcon } from "@/lib/area-icons";
import { getArea } from "@/lib/areas";
import {
  guidanceForArea,
  guidanceForProfile,
  PROFILES,
  type Guidance,
  type Profile,
} from "@/lib/guidance";

/** Âncora do formulário nas páginas de área e de orientação. */
export const ATTENDANCE_ID = "atendimento";

const PROFILE_ICONS: Record<Profile, LucideIcon> = {
  empresa: Building2,
  produtor: Tractor,
  pessoa: UsersRound,
};

/** As situações agrupadas por perfil: o visitante se localiza antes de escolher o assunto. */
export function GuidanceByProfile({ className = "" }: { className?: string }) {
  return (
    <div className={`grid gap-6 lg:grid-cols-3 ${className}`}>
      {PROFILES.map((profile) => {
        const Icon = PROFILE_ICONS[profile.value];
        const id = `perfil-${profile.value}`;
        return (
          <section
            key={profile.value}
            aria-labelledby={id}
            className="rounded-2xl border border-border bg-card p-6 sm:p-7"
          >
            <Icon aria-hidden="true" className="h-6 w-6 text-gold-ink" />
            <h3 id={id} className="mt-4 text-2xl leading-tight text-primary">
              {profile.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{profile.text}</p>
            <ul className="mt-5">
              {guidanceForProfile(profile.value).map((g) => (
                <li key={g.slug} className="border-t border-border">
                  <Link
                    to="/orientacao/$slug"
                    params={{ slug: g.slug }}
                    className="group flex min-h-11 items-start justify-between gap-3 py-3.5 text-base leading-snug text-primary transition-colors hover:text-gold-ink"
                  >
                    {g.situation}
                    <ArrowRight
                      aria-hidden="true"
                      className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-gold-ink"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** Situações de uma área, usadas na página dela. */
export function GuidanceList({ items, className = "" }: { items: Guidance[]; className?: string }) {
  return (
    <ul className={`grid gap-x-10 ${items.length > 1 ? "lg:grid-cols-2" : ""} ${className}`}>
      {items.map((g) => {
        const Icon = areaIcon(g.area);
        return (
          <li key={g.slug} className="border-t border-border">
            <Link
              to="/orientacao/$slug"
              params={{ slug: g.slug }}
              className="group flex h-full items-start gap-4 py-6"
            >
              <Icon aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-gold-ink" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl leading-snug text-primary transition-colors group-hover:text-gold-ink">
                  {g.situation}
                </span>
                <span className="mt-1.5 block text-sm text-muted-foreground">
                  {getArea(g.area)?.title}
                </span>
              </span>
              <ArrowRight
                aria-hidden="true"
                className="mt-1.5 h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-gold-ink"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Pedido de atendimento da página: leva ao formulário que está nela mesma. */
export function AttendanceLink({ className = "" }: { className?: string }) {
  return (
    <a
      href={`#${ATTENDANCE_ID}`}
      className={`inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-7 text-sm font-medium text-[#07090d] transition-colors hover:bg-[#b98a45] ${className}`}
    >
      Solicitar atendimento
    </a>
  );
}

/** Formulário de contato no fim da página, com a área já escolhida. */
export function AttendanceSection({ area, guidance }: { area: string; guidance?: string }) {
  return (
    <section
      id={ATTENDANCE_ID}
      aria-labelledby="atendimento-titulo"
      className="scroll-mt-24 border-t border-border bg-[image:var(--gradient-veil)] py-14 sm:py-20"
    >
      <div className="mx-auto grid w-full max-w-[80rem] gap-10 px-[5vw] sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 xl:px-12">
        <div>
          <h2 id="atendimento-titulo" className="text-3xl leading-tight text-primary sm:text-4xl">
            Solicitar atendimento
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
            Descreva a situação em poucas linhas. O escritório lê a mensagem e responde pelo e-mail
            ou telefone informado, com a indicação dos documentos necessários para a análise.
          </p>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
            O contato é protegido por sigilo profissional e não gera compromisso de contratação.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <ContactForm area={area} {...(guidance ? { guidance } : {})} />
        </div>
      </div>
    </section>
  );
}

/** No blog: liga a análise à página de orientação da área e ao pedido de atendimento. */
export function BlogGuidance({ area }: { area: string }) {
  const items = guidanceForArea(area);
  const buttonClass =
    "mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-7 text-sm font-medium text-[#07090d] transition-colors hover:bg-[#b98a45]";
  const linkClass =
    "inline-flex min-h-11 items-center text-gold-ink underline underline-offset-4 hover:text-primary";
  return (
    <aside
      aria-labelledby="blog-orientacao"
      className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8"
    >
      <h2 id="blog-orientacao" className="text-2xl text-primary">
        Orientação e atendimento
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        As análises tratam do tema em geral. A aplicação a uma situação concreta depende dos
        documentos e dos prazos de cada caso.
      </p>
      <ul className="mt-3 text-sm">
        {items.map((g) => (
          <li key={g.slug}>
            <Link to="/orientacao/$slug" params={{ slug: g.slug }} className={linkClass}>
              {g.title}
            </Link>
          </li>
        ))}
      </ul>
      {items.length > 0 ? (
        <Link
          to="/areas/$slug"
          params={{ slug: area }}
          hash={ATTENDANCE_ID}
          className={buttonClass}
        >
          Solicitar atendimento
        </Link>
      ) : (
        <Link to="/" hash="contato" className={buttonClass}>
          Solicitar atendimento
        </Link>
      )}
    </aside>
  );
}
