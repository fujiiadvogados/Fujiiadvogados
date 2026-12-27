import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { ContactForm } from "@/components/contact-form";
import { areaIcon } from "@/lib/area-icons";
import { getArea } from "@/lib/areas";
import { GUIDANCE, guidanceForArea, type Guidance } from "@/lib/guidance";

/** Âncora do formulário nas páginas de área e de orientação. */
export const ATTENDANCE_ID = "atendimento";

/** Lista das situações, com a área de cada uma. Nove itens fecham a grade em 1 ou 3 colunas. */
export function GuidanceList({
  items = GUIDANCE,
  className = "",
}: {
  items?: Guidance[];
  className?: string;
}) {
  return (
    <ul className={`grid gap-x-10 ${items.length > 1 ? "lg:grid-cols-3" : ""} ${className}`}>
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
export function AttendanceSection({ area }: { area: string }) {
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
          <ContactForm area={area} />
        </div>
      </div>
    </section>
  );
}

/** No blog: liga a análise à página de orientação da área e ao pedido de atendimento. */
export function BlogGuidance({ area }: { area: string }) {
  const items = guidanceForArea(area);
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
        <li>
          {items.length > 0 ? (
            <Link
              to="/areas/$slug"
              params={{ slug: area }}
              hash={ATTENDANCE_ID}
              className={linkClass}
            >
              Solicitar atendimento
            </Link>
          ) : (
            <Link to="/" hash="contato" className={linkClass}>
              Solicitar atendimento
            </Link>
          )}
        </li>
      </ul>
    </aside>
  );
}
