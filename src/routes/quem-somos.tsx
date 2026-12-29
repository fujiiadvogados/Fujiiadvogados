import { createFileRoute, Link } from "@tanstack/react-router";

import { SiteHeader } from "@/components/site-header";
import { BrandMark } from "@/components/brand-mark";
import { SiteFooter } from "@/components/site-footer";
import { ChatAssistant } from "@/components/chat-assistant";
import { pageHead, publicPageHeaders } from "@/lib/seo";

const TITLE = "Quem Somos — Fujii Advocacia & Consultoria Jurídica";
const DESCRIPTION =
  "Missão, visão, valores e propósito da Fujii Advocacia & Consultoria Jurídica: trabalho técnico, linguagem clara e sigilo profissional, em Cuiabá (MT) e em todo o Brasil.";

export const Route = createFileRoute("/quem-somos")({
  headers: publicPageHeaders,
  head: () => pageHead({ title: TITLE, description: DESCRIPTION, path: "/quem-somos" }),
  component: QuemSomos,
});

const PILARES = [
  {
    title: "Missão",
    text: "Prestar assessoria jurídica com trabalho técnico e linguagem clara, informando prazos, custos e riscos de cada alternativa.",
  },
  {
    title: "Visão",
    text: "Atuar com profundidade técnica em direito tributário, do agronegócio e do crédito rural, com atendimento próximo ao cliente.",
  },
  {
    title: "Valores",
    text: "Transparência em cada etapa, rigor técnico e sigilo profissional.",
  },
  {
    title: "Propósito",
    text: "Oferecer às pessoas, às famílias, aos produtores e às empresas a orientação necessária para decidir com conhecimento.",
  },
];

function QuemSomos() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main id="conteudo" className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div className="pointer-events-none absolute inset-0 bg-[image:var(--gradient-halo)]" />
          <div className="relative mx-auto w-full max-w-[80rem] px-[5vw] py-16 sm:px-8 sm:py-20 xl:px-12">
            <h1 className="max-w-3xl text-3xl leading-tight text-primary sm:text-4xl lg:text-5xl">
              Quem somos
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
              A Fujii Advocacia & Consultoria Jurídica é um escritório de Cuiabá (MT), conduzido
              pelo Dr. Domingos D. S. Fujii, advogado inscrito na OAB/MT sob o n.º 38237/O. O
              atendimento é presencial, mediante agendamento, e remoto para todo o Brasil.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[80rem] px-[5vw] py-16 sm:px-8 sm:py-20 xl:px-12">
          <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 xl:grid-cols-4">
            {PILARES.map((p) => (
              <article key={p.title} className="rounded-xl border border-border bg-card p-6 sm:p-8">
                <h2 className="text-2xl text-primary">{p.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-[image:var(--gradient-veil)] py-16 sm:py-20">
          <div className="mx-auto grid w-full max-w-[80rem] items-center gap-10 px-[5vw] sm:px-8 md:grid-cols-2 xl:px-12">
            <BrandMark className="mx-auto h-auto w-full" />
            <div>
              <h2 className="text-3xl text-primary">Como trabalhamos</h2>
              <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                Cada caso é analisado individualmente. Estudamos os documentos e os precedentes
                aplicáveis e apresentamos as alternativas, com prazos, custos e riscos.
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                O cliente acompanha o andamento por relatórios e tem contato direto com o advogado
                responsável.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[80rem] px-[5vw] py-16 sm:px-8 sm:py-20 xl:px-12">
          <h2 className="text-3xl text-primary">Formação</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Pós-graduação em Direito Tributário e Processo Tributário",
                text: "Base técnica para planejamento fiscal, contencioso administrativo e defesa em execuções fiscais.",
              },
              {
                title: "Pós-graduação em Direito Administrativo, Licitações e Contratos",
                text: "Atuação junto à Administração Pública, certames licitatórios e contratos administrativos.",
              },
              {
                title: "Cursos em Direito do Trabalho e Processo do Trabalho",
                text: "Aperfeiçoamento contínuo nas relações de trabalho urbanas e rurais, na via preventiva e contenciosa.",
              },
            ].map((item) => (
              <li key={item.title} className="rounded-2xl border border-border bg-card p-6">
                <h3 className="text-lg leading-snug text-primary">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </li>
            ))}
          </ul>
          <Link
            to="/"
            hash="contato"
            className="mt-10 inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-7 text-sm font-medium text-[#07090d] transition-colors hover:bg-[#b98a45]"
          >
            Solicitar atendimento
          </Link>
        </section>
      </main>

      <SiteFooter />
      <ChatAssistant />
    </div>
  );
}
