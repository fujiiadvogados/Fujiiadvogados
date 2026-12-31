import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChatAssistant } from "@/components/chat-assistant";
import { AttendanceLink, AttendanceSection, GuidanceList } from "@/components/guidance";
import { guidanceForArea } from "@/lib/guidance";
import { AREAS, getArea } from "@/lib/areas";
import { breadcrumbJsonLd, faqJsonLd, pageHead, publicPageHeaders } from "@/lib/seo";

export const Route = createFileRoute("/areas/$slug")({
  loader: ({ params }) => {
    // Áreas que saíram da lista (2026-12-23): links antigos vão para a lista de áreas.
    // Permanente (308): o Google troca o endereço antigo pelo novo em vez de guardar os dois.
    if (params.slug === "civil" || params.slug === "trabalhista") {
      throw redirect({ to: "/areas", statusCode: 308 });
    }
    const area = getArea(params.slug);
    if (!area) throw notFound();
    return { slug: area.slug };
  },
  headers: publicPageHeaders,
  head: ({ params }) => {
    const area = getArea(params.slug);
    if (!area) {
      return {
        meta: [
          { title: "Área não encontrada — Fujii Advocacia & Consultoria Jurídica" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const path = `/areas/${area.slug}`;
    return pageHead({
      title: `${area.title} — ${area.commercial} | Fujii Advocacia`,
      description: area.text,
      path,
      image: area.shareImage,
      jsonLd: [
        breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Áreas de atuação", path: "/areas" },
          { name: area.title, path },
        ]),
        ...(area.faq.length > 0 ? [faqJsonLd(area.faq)] : []),
      ],
    });
  },
  notFoundComponent: AreaNotFound,
  component: AreaDetail,
});

function AreaNotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader />
      <main
        id="conteudo"
        className="mx-auto w-full max-w-[80rem] flex-1 px-[5vw] py-24 sm:px-8 xl:px-12"
      >
        <h1 className="text-3xl text-primary">Área não encontrada</h1>
        <p className="mt-4 text-muted-foreground">
          Essa página não existe ou foi movida. Veja todas as áreas de atuação.
        </p>
        <Link
          to="/areas"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-xs tracking-[0.14em] text-primary-foreground uppercase"
        >
          Áreas de atuação
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}

function AreaDetail() {
  const { slug } = Route.useLoaderData();
  const area = getArea(slug)!;
  const related = AREAS.filter((a) => a.slug !== area.slug);
  const guidance = guidanceForArea(area.slug);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader />

      <main id="conteudo" className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div className="pointer-events-none absolute inset-0 bg-[image:var(--gradient-halo)]" />
          <div className="relative mx-auto grid w-full max-w-[80rem] items-center gap-10 px-[5vw] py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] xl:px-12">
            <div>
              <nav aria-label="Trilha de navegação" className="text-xs text-muted-foreground">
                <Link
                  to="/areas"
                  className="inline-flex min-h-11 items-center tracking-[0.16em] uppercase hover:text-gold-ink"
                >
                  Áreas de atuação
                </Link>
              </nav>
              <h1 className="mt-3 text-3xl leading-tight text-primary sm:text-4xl">{area.title}</h1>
              <p className="mt-2 text-base text-gold-ink">{area.commercial}</p>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground hyphens-none">
                {area.text}
              </p>
              <AttendanceLink className="mt-8" />
            </div>

            <img
              src={area.image}
              srcSet={area.imageSrcSet}
              sizes="(min-width: 1024px) 36rem, 90vw"
              fetchPriority="high"
              alt={area.alt}
              width={1200}
              height={800}
              className="aspect-[4/3] w-full rounded-3xl border border-border object-cover"
            />
          </div>
        </section>

        <section
          id="subareas"
          className="mx-auto w-full max-w-[80rem] scroll-mt-24 px-[5vw] py-14 sm:px-8 sm:py-20 xl:px-12"
        >
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="text-2xl text-primary sm:text-3xl">Subáreas de atuação</h2>
              <ul className="mt-6 text-sm leading-relaxed text-foreground/80">
                {area.subareas.map((s) => (
                  <li key={s} className="border-t border-border py-3">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-2xl text-primary sm:text-3xl">Forma de atuação</h2>
              <p className="mt-6 text-base leading-relaxed text-foreground/80">{area.solution}</p>
              <Link
                to="/blog/area/$slug"
                params={{ slug: area.slug }}
                className="mt-6 inline-flex min-h-11 items-center text-sm text-gold-ink underline underline-offset-4"
              >
                Análises e novidades oficiais desta área no blog
              </Link>
            </div>
          </div>
        </section>

        {guidance.length > 0 && (
          <section className="mx-auto w-full max-w-[80rem] px-[5vw] pb-14 sm:px-8 sm:pb-20 xl:px-12">
            <h2 className="text-2xl text-primary sm:text-3xl">Orientação sobre o assunto</h2>
            <GuidanceList items={guidance} className="mt-6" />
          </section>
        )}

        {area.faq.length > 0 && (
          <section className="mx-auto w-full max-w-[80rem] px-[5vw] pb-14 sm:px-8 sm:pb-20 xl:px-12">
            <h2 className="text-2xl text-primary sm:text-3xl">Perguntas frequentes</h2>
            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              {area.faq.map((f) => (
                <details key={f.q} className="group rounded-2xl border border-border bg-card p-6">
                  <summary className="cursor-pointer list-none text-base text-primary marker:hidden">
                    {f.q}
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground hyphens-none">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        <AttendanceSection key={area.slug} area={area.slug} />

        {related.length > 0 && (
          <section className="border-t border-border py-14 sm:py-20">
            <div className="mx-auto w-full max-w-[80rem] px-[5vw] sm:px-8 xl:px-12">
              <h2 className="text-2xl text-primary sm:text-3xl">Outras áreas de atuação</h2>
              <ul className="mt-6 grid gap-x-10 text-sm sm:grid-cols-2 lg:grid-cols-4">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      to="/areas/$slug"
                      params={{ slug: r.slug }}
                      className="inline-flex min-h-11 items-center text-primary transition-colors hover:text-gold-ink"
                    >
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
      <ChatAssistant />
    </div>
  );
}
