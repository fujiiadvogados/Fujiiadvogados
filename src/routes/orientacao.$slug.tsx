import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChatAssistant } from "@/components/chat-assistant";
import { AttendanceLink, AttendanceSection } from "@/components/guidance";
import { getArea } from "@/lib/areas";
import { formatDate } from "@/lib/blog-meta";
import { getGuidance, GUIDANCE_CHECKED_AT } from "@/lib/guidance";
import { breadcrumbJsonLd, pageHead, publicPageHeaders } from "@/lib/seo";
import { EXTERNAL_LINK } from "@/lib/site";

export const Route = createFileRoute("/orientacao/$slug")({
  loader: ({ params }) => {
    if (!getGuidance(params.slug)) throw notFound();
    return { slug: params.slug };
  },
  headers: publicPageHeaders,
  head: ({ params }) => {
    const guidance = getGuidance(params.slug);
    const area = guidance && getArea(guidance.area);
    if (!guidance || !area) {
      return {
        meta: [
          { title: "Página não encontrada — Fujii Advocacia & Consultoria Jurídica" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const path = `/orientacao/${guidance.slug}`;
    return pageHead({
      title: guidance.seoTitle,
      description: guidance.description,
      path,
      image: area.shareImage,
      jsonLd: [
        breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Orientação jurídica", path: "/orientacao" },
          { name: guidance.title, path },
        ]),
      ],
    });
  },
  notFoundComponent: GuidanceNotFound,
  component: GuidancePage,
});

function GuidanceNotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader />
      <main
        id="conteudo"
        className="mx-auto w-full max-w-[80rem] flex-1 px-[5vw] py-24 sm:px-8 xl:px-12"
      >
        <h1 className="text-3xl text-primary">Página não encontrada</h1>
        <Link
          to="/orientacao"
          className="mt-6 inline-flex min-h-11 items-center text-gold-ink underline underline-offset-4"
        >
          Ver todos os assuntos
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}

const container = "mx-auto w-full max-w-[80rem] px-[5vw] sm:px-8 xl:px-12";
const listClass = "mt-6 text-base leading-relaxed text-foreground/85";
const linkClass = "text-gold-ink underline underline-offset-4";

function GuidancePage() {
  const { slug } = Route.useLoaderData();
  const guidance = getGuidance(slug)!;
  const area = getArea(guidance.area)!;

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="conteudo" className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div className="pointer-events-none absolute inset-0 bg-[image:var(--gradient-halo)]" />
          <div className={`relative py-12 sm:py-16 ${container}`}>
            <nav aria-label="Trilha de navegação" className="text-sm text-muted-foreground">
              <Link
                to="/orientacao"
                className="inline-flex min-h-11 items-center hover:text-gold-ink"
              >
                Orientação jurídica
              </Link>
              <span aria-hidden="true" className="mx-2">
                ›
              </span>
              <Link
                to="/areas/$slug"
                params={{ slug: area.slug }}
                className="inline-flex min-h-11 items-center hover:text-gold-ink"
              >
                {area.title}
              </Link>
            </nav>
            <h1 className="mt-3 max-w-4xl text-3xl leading-tight text-balance text-primary sm:text-5xl">
              {guidance.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground hyphens-none sm:text-lg">
              {guidance.intro}
            </p>
            <AttendanceLink className="mt-8" />
          </div>
        </section>

        <div
          className={`grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.3fr_0.7fr] lg:gap-16 ${container}`}
        >
          <div className="min-w-0">
            <section aria-labelledby="situacoes">
              <h2 id="situacoes" className="text-2xl text-primary sm:text-3xl">
                Quando esta página se aplica
              </h2>
              <ul className={listClass}>
                {guidance.signs.map((sign) => (
                  <li key={sign} className="border-t border-border py-3">
                    {sign}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="regras" className="mt-12">
              <h2 id="regras" className="text-2xl text-primary sm:text-3xl">
                O que a lei e os tribunais preveem
              </h2>
              <dl className="mt-6">
                {guidance.rules.map((rule) => (
                  <div key={rule.title} className="border-t border-border py-5">
                    <dt className="font-display text-xl text-primary">{rule.title}</dt>
                    <dd className="mt-2 text-base leading-relaxed text-foreground/85">
                      {rule.text}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-labelledby="atuacao" className="mt-12">
              <h2 id="atuacao" className="text-2xl text-primary sm:text-3xl">
                Como o escritório atua
              </h2>
              <p className="mt-5 text-base leading-relaxed text-foreground/85">{area.solution}</p>
              <p className="mt-4 text-base leading-relaxed text-foreground/85">
                O trabalho é conduzido pelo Dr. Domingos D. S. Fujii, OAB/MT n.º 38237/O. Conheça{" "}
                <Link to="/quem-somos" className={linkClass}>
                  o escritório
                </Link>
                .
              </p>
            </section>
          </div>

          <aside className="min-w-0 space-y-10">
            <section aria-labelledby="documentos">
              <h2 id="documentos" className="text-2xl text-primary">
                Documentos a reunir
              </h2>
              <ul className="mt-5 text-sm leading-relaxed text-foreground/85">
                {guidance.documents.map((doc) => (
                  <li key={doc} className="border-t border-border py-3">
                    {doc}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="fontes">
              <h2 id="fontes" className="text-2xl text-primary">
                Para aprofundar
              </h2>
              <ul className="mt-5 text-sm leading-relaxed">
                {guidance.article && (
                  <li className="border-t border-border py-3">
                    <span className="block text-muted-foreground">Biblioteca jurídica</span>
                    <Link
                      to="/blog/artigo/$slug"
                      params={{ slug: guidance.article.slug }}
                      className={linkClass}
                    >
                      {guidance.article.label}
                    </Link>
                  </li>
                )}
                {guidance.sources.map((source) => (
                  <li key={source.url} className="border-t border-border">
                    <a
                      href={source.url}
                      {...EXTERNAL_LINK}
                      className="flex min-h-11 items-center justify-between gap-3 py-3 text-gold-ink hover:text-primary"
                    >
                      <span>
                        {source.label}
                        <span className="sr-only"> (abre em nova aba)</span>
                      </span>
                      <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <p className="border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
              Conteúdo informativo, conferido em{" "}
              {formatDate(guidance.checkedAt ?? GUIDANCE_CHECKED_AT)}. Não substitui a análise do
              caso. Leis e prazos podem mudar.
            </p>
          </aside>
        </div>

        <AttendanceSection key={guidance.slug} area={area.slug} guidance={guidance.slug} />
      </main>
      <SiteFooter />
      <ChatAssistant />
    </div>
  );
}
