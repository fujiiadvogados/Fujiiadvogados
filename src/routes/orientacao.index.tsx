import { createFileRoute } from "@tanstack/react-router";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChatAssistant } from "@/components/chat-assistant";
import { GuidanceByProfile } from "@/components/guidance";
import { breadcrumbJsonLd, pageHead, publicPageHeaders } from "@/lib/seo";

const TITLE = "Orientação jurídica por assunto — Fujii Advocacia & Consultoria Jurídica";
const DESCRIPTION =
  "Prazos, regras e documentos em situações comuns: autuação fiscal, execução, dívida rural, golpe do Pix, INSS, voo cancelado, plano de saúde e negativação.";

export const Route = createFileRoute("/orientacao/")({
  headers: publicPageHeaders,
  head: () =>
    pageHead({
      title: TITLE,
      description: DESCRIPTION,
      path: "/orientacao",
      jsonLd: [
        breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Orientação jurídica", path: "/orientacao" },
        ]),
      ],
    }),
  component: GuidanceIndex,
});

function GuidanceIndex() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="conteudo" className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div className="pointer-events-none absolute inset-0 bg-[image:var(--gradient-halo)]" />
          <div className="relative mx-auto w-full max-w-[80rem] px-[5vw] py-14 sm:px-8 sm:py-20 xl:px-12">
            <h1 className="max-w-3xl text-3xl leading-tight text-primary sm:text-4xl">
              Orientação jurídica por assunto
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground hyphens-none">
              Encontre o seu perfil e escolha a situação mais próxima. Cada página explica o que a
              lei prevê, os prazos, os documentos a reunir e a atuação do escritório.
            </p>
          </div>
        </section>
        <section className="mx-auto w-full max-w-[80rem] px-[5vw] py-14 sm:px-8 sm:py-20 xl:px-12">
          <h2 className="sr-only">Situações por perfil</h2>
          <GuidanceByProfile />
        </section>
      </main>
      <SiteFooter />
      <ChatAssistant />
    </div>
  );
}
