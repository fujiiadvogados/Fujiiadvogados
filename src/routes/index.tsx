import { createFileRoute, Link } from "@tanstack/react-router";
import { Phone } from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChatAssistant } from "@/components/chat-assistant";
import { ContactForm } from "@/components/contact-form";
import { HomeLibrary } from "@/components/home-library";
import { PremiumHero } from "@/components/premium-home";
import { GuidanceByProfile } from "@/components/guidance";
import { LocationMap } from "@/components/location-map";
import { AREAS } from "@/lib/areas";
import { EMAIL, EXTERNAL_LINK, PHONE_HREF, PHONE_LABEL, WHATSAPP_LINK } from "@/lib/site";
import { homeArticles } from "@/lib/editorial.functions";
import { firmJsonLd, pageHead, publicPageHeaders, websiteJsonLd } from "@/lib/seo";
import { WhatsappIcon } from "@/components/brand-icons";

export const Route = createFileRoute("/")({
  loader: () => homeArticles().catch(() => []),
  staleTime: Infinity,
  headers: publicPageHeaders,
  head: () =>
    pageHead({
      title: "Fujii Advocacia & Consultoria Jurídica | Advogado em Cuiabá (MT)",
      description:
        "Advocacia e consultoria em Cuiabá (MT) e remoto: tributário, execuções fiscais, agrário, agronegócio, bancário, previdenciário, aéreo, saúde e consumidor.",
      path: "/",
      jsonLd: [firmJsonLd(), websiteJsonLd()],
    }),
  component: Index,
});

function Index() {
  const latest = Route.useLoaderData();
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader />

      <main id="conteudo" className="flex-1">
        <PremiumHero />

        {/* Orientação: começa pelo problema do visitante, antes da lista de áreas */}
        <section
          aria-labelledby="home-orientacao"
          className="mx-auto w-full max-w-[80rem] px-[5vw] py-16 sm:px-8 sm:py-20 xl:px-12"
        >
          <h2 id="home-orientacao" className="text-3xl text-primary sm:text-4xl">
            Orientação por assunto
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Encontre a situação mais próxima da sua e veja o que a lei prevê, quais são os prazos e
            que documentos reunir.
          </p>
          <GuidanceByProfile className="mt-10" />
        </section>

        {/* Áreas */}
        <section
          id="areas"
          className="scroll-mt-24 border-y border-border bg-[image:var(--gradient-veil)] py-16 sm:py-20"
        >
          <div className="mx-auto w-full max-w-[80rem] px-[5vw] sm:px-8 xl:px-12">
            <h2 className="text-3xl text-primary sm:text-4xl">Áreas de atuação</h2>
            <ul className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {AREAS.map((area) => (
                <li key={area.slug} className="border-t border-border">
                  <Link
                    to="/areas/$slug"
                    params={{ slug: area.slug }}
                    className="group block h-full py-6"
                  >
                    <h3 className="text-2xl leading-tight text-primary transition-colors group-hover:text-gold-ink">
                      {area.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">
                      {area.promise}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Escritório */}
        <section className="mx-auto w-full max-w-[80rem] px-[5vw] py-16 sm:px-8 sm:py-20 xl:px-12">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
            <div>
              <h2 className="text-3xl text-primary sm:text-4xl">O escritório</h2>
              <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                Cada caso é analisado individualmente, a partir dos documentos e do contexto
                apresentado. O cliente é informado das alternativas, dos custos e dos riscos, e
                acompanha o andamento diretamente com o advogado responsável.
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                As informações recebidas são protegidas pelo sigilo profissional e tratadas conforme
                a LGPD e o Código de Ética e Disciplina da OAB.
              </p>
              <Link
                to="/quem-somos"
                className="mt-6 inline-flex min-h-11 items-center text-sm text-gold-ink underline underline-offset-4"
              >
                Quem somos
              </Link>
            </div>
            <div>
              <h3 className="text-xl text-primary">Formação</h3>
              <ul className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {[
                  "Pós-graduado em Direito Tributário e Processo Tributário",
                  "Pós-graduado em Direito Administrativo, Licitações e Contratos",
                  "Formação complementar em Direito e Processo do Trabalho",
                ].map((item) => (
                  <li key={item} className="border-t border-border py-3">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <HomeLibrary latest={latest} />

        <LocationMap />

        {/* Contato */}
        <section id="contato" className="scroll-mt-24 py-20 sm:py-24">
          <div className="mx-auto grid w-full max-w-[80rem] gap-14 px-[5vw] sm:px-8 lg:grid-cols-[0.85fr_1.15fr] xl:px-12">
            <div className="relative">
              <h2 className="text-3xl leading-tight text-primary sm:text-4xl">Contato</h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
                Preencha o formulário para que o escritório possa retornar o contato.
              </p>
              {/* Frase curta própria: o e-mail fica junto dela (mesma linha quando cabe, logo abaixo
                  quando não cabe), sem deixar um vão no meio do parágrafo anterior. */}
              <p className="mt-2 max-w-md text-base leading-relaxed text-muted-foreground">
                A mensagem é enviada ao e-mail{" "}
                <a
                  href={`mailto:${EMAIL}`}
                  className="whitespace-nowrap text-gold-ink underline underline-offset-4"
                >
                  {EMAIL}
                </a>
                .
              </p>
              <p className="mt-8 text-xs tracking-[0.24em] text-muted-foreground uppercase">
                Outros canais
              </p>
              <ul className="mt-2 text-sm text-primary">
                <li>
                  <a
                    href={WHATSAPP_LINK}
                    {...EXTERNAL_LINK}
                    className="inline-flex min-h-11 items-center gap-2.5 text-white hover:text-white"
                  >
                    <WhatsappIcon className="h-4 w-4 text-whatsapp-strong" />
                    WhatsApp
                  </a>
                </li>
                <li>
                  <a
                    href={PHONE_HREF}
                    className="inline-flex min-h-11 items-center gap-2.5 hover:text-gold-ink"
                  >
                    <Phone className="h-4 w-4 text-gold-ink" aria-hidden="true" />
                    {PHONE_LABEL}
                  </a>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <ChatAssistant />
    </div>
  );
}
