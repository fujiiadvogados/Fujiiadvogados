import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, Scale, MessageSquare } from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChatAssistant } from "@/components/chat-assistant";
import { pageHead, publicPageHeaders } from "@/lib/seo";

const TITLE = "Ética, Moral e Valores — Fujii Advocacia & Consultoria Jurídica";
const DESCRIPTION =
  "Compromissos éticos do escritório: sigilo profissional, prevenção de conflito de interesses, anticorrupção, comunicação clara e honorários conforme a OAB.";

export const Route = createFileRoute("/etica")({
  headers: publicPageHeaders,
  head: () => pageHead({ title: TITLE, description: DESCRIPTION, path: "/etica" }),
  component: Etica,
});

const CONDUTA = [
  {
    icon: ShieldCheck,
    title: "Segredo profissional",
    text: "Compromisso com o sigilo das informações de cada cliente. Documentos e conversas são acessados apenas pela equipe designada ao caso, com controle de acesso e descarte seguro.",
  },
  {
    icon: Scale,
    title: "Conflito de interesses",
    text: "Antes de aceitar qualquer demanda, fazemos triagem de conflito. Nunca atuamos, simultânea ou sucessivamente, em favor de interesses opostos aos de um cliente atual ou anterior.",
  },
  {
    icon: MessageSquare,
    title: "Anticorrupção e compliance",
    text: "O escritório não admite práticas ilícitas, tráfico de influência ou pagamentos de facilitação. A atuação é técnica e documentada.",
  },
];

const PILARES_CLIENTE = [
  {
    title: "Comunicação clara",
    text: "O andamento é explicado em linguagem acessível, com informação sobre a fase do caso e os próximos passos.",
  },
  {
    title: "Honorários",
    text: "Formalizados em contrato escrito, conforme a complexidade do trabalho, a Tabela de Honorários e o Código de Ética da OAB.",
  },
  {
    title: "Informação sobre riscos",
    text: "O cliente é informado dos riscos de cada medida e das alternativas administrativas ou negociais, quando existirem.",
  },
];

function Etica() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main id="conteudo" className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div className="pointer-events-none absolute inset-0 bg-[image:var(--gradient-halo)]" />
          <div className="relative mx-auto w-full max-w-[80rem] px-[5vw] py-16 sm:px-8 sm:py-20 xl:px-12">
            <h1 className="max-w-3xl text-3xl leading-tight text-primary sm:text-4xl lg:text-5xl">
              Ética e valores
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
              Compromissos que orientam a conduta do escritório e a relação com os clientes, em
              conformidade com o Estatuto da Advocacia e o Código de Ética da OAB.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[80rem] px-[5vw] py-16 sm:px-8 sm:py-20 xl:px-12">
          <h2 className="text-3xl text-primary">Código de conduta interna</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {CONDUTA.map((c) => (
              <article key={c.title} className="rounded-xl border border-border bg-card p-6 sm:p-8">
                <c.icon className="h-6 w-6 text-gold-ink" aria-hidden="true" />
                <h3 className="mt-4 text-xl text-primary">{c.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-[image:var(--gradient-veil)] py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[80rem] px-[5vw] sm:px-8 xl:px-12">
            <h2 className="text-3xl text-primary">Relação com o cliente</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {PILARES_CLIENTE.map((p) => (
                <article
                  key={p.title}
                  className="rounded-xl border border-border bg-card p-6 sm:p-8"
                >
                  <h3 className="text-xl text-primary">{p.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
                </article>
              ))}
            </div>

            <div className="mt-12 rounded-xl border border-border bg-card p-6 sm:p-8">
              <h3 className="text-xl text-primary">Publicidade sóbria e informativa</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Toda a comunicação deste site observa o Provimento nº 205/2021 do Conselho Federal
                da OAB: conteúdo informativo, sem mercantilização da profissão, sem captação de
                clientela, sem divulgação de valores de causas, resultados obtidos ou promessas de
                êxito. Os dados pessoais e processuais são tratados conforme a LGPD (Lei nº
                13.709/2018).
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <ChatAssistant />
    </div>
  );
}
