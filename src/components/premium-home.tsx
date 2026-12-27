import { useRef, useState, type PointerEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Eye,
  EyeOff,
  FileSearch,
  MessagesSquare,
} from "lucide-react";

import officeImage from "@/assets/escritorio-ilustrativo.webp";
import officeImage800 from "@/assets/escritorio-ilustrativo-800.webp";
import { BrandMark } from "@/components/brand-mark";
import { WhatsappIcon } from "@/components/brand-icons";
import { AREAS } from "@/lib/areas";
import { EXTERNAL_LINK, FIRM_NAME, whatsappLink } from "@/lib/site";

/*
 * Home escura/mascarada aprovada pelo Dr. Domingos: fundo quase preto/dourado,
 * escritório (imagem ilustrativa) dentro das letras FUJII, janela de luz que
 * segue cursor/toque e botão "Revelar o escritório". Logo existente, placa
 * OAB/MT nº 38237/O, WhatsApp e chat do site mantidos (chat no index).
 * Ética OAB: informativo, sem promessa de resultado.
 */

export function PremiumHero() {
  const [revealed, setRevealed] = useState(false);
  const [light, setLight] = useState({ x: 50, y: 42 });
  const frameRef = useRef<HTMLDivElement>(null);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    setLight({
      x: Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100)),
    });
  };

  return (
    <section className="relative isolate overflow-hidden bg-[#07090d] text-[#f5efe3]">
      <div
        ref={frameRef}
        onPointerMove={onPointerMove}
        className="relative mx-auto w-full max-w-[80rem] px-[5vw] pt-14 pb-16 sm:px-8 sm:pt-20 sm:pb-20 xl:px-12"
      >
        {/* Janela de luz que segue cursor/toque */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-[background] duration-150 motion-reduce:transition-none"
          style={{
            background: `radial-gradient(34rem circle at ${light.x}% ${light.y}%, rgba(201,162,75,0.16), transparent 65%)`,
          }}
        />
        <div className="relative">
          <BrandMark
            variant="logo-reverse"
            alt={FIRM_NAME}
            priority
            className="h-14 w-auto sm:h-16"
          />
          <p className="mt-8 text-xs tracking-[0.32em] text-[#c9a24b] uppercase">
            Advocacia &amp; Consultoria Jurídica · Cuiabá (MT)
          </p>

          {/* FUJII mascarado: imagem do escritório dentro das letras */}
          <div className="relative mt-4 select-none" aria-hidden="true">
            <img
              src={officeImage}
              srcSet={`${officeImage800} 800w, ${officeImage} 1600w`}
              sizes="(max-width: 640px) 100vw, 80rem"
              alt=""
              width={1600}
              height={900}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${
                revealed ? "opacity-90" : "opacity-0"
              }`}
            />
            <p
              className="relative text-[clamp(4.5rem,19vw,15rem)] leading-[0.9] font-semibold tracking-[0.04em]"
              style={
                revealed
                  ? { color: "rgba(245,239,227,0.92)", textShadow: "0 2px 30px rgba(0,0,0,0.8)" }
                  : {
                      backgroundImage: `url(${officeImage})`,
                      backgroundSize: "cover",
                      backgroundPosition: `${light.x}% ${light.y}%`,
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                    }
              }
            >
              FUJII
            </p>
          </div>

          <h1 className="mt-6 max-w-2xl text-3xl leading-tight text-balance sm:text-5xl">
            Quando o direito vira urgência, a estratégia decide.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#f5efe3]/80 sm:text-lg">
            Análise individual da sua demanda, explicação acessível das alternativas e dos riscos de
            cada caminho — sem promessa de resultado.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={whatsappLink(
                "Olá! Gostaria de agendar um atendimento com a Fujii Advocacia & Consultoria Jurídica.",
              )}
              {...EXTERNAL_LINK}
              className="wa-react inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#c9a24b] px-7 text-sm font-semibold text-[#14100a] transition duration-200 hover:bg-[#dbb45e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a24b] motion-safe:hover:-translate-y-0.5"
            >
              <WhatsappIcon className="h-4 w-4" />
              Falar no WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setRevealed((v) => !v)}
              aria-pressed={revealed}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white/5 px-7 text-sm font-medium ring-1 ring-[#c9a24b]/50 backdrop-blur-md ring-inset transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a24b]"
            >
              {revealed ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
              {revealed ? "Recolocar a máscara" : "Revelar o escritório"}
            </button>
            <Link
              to="/"
              hash="areas"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-medium text-[#f5efe3]/90 ring-1 ring-white/25 ring-inset transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a24b]"
            >
              Conhecer as áreas
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#c9a24b]/30 pt-6 text-sm text-[#f5efe3]/85">
            <p>
              <span className="font-semibold text-[#f5efe3]">Dr. Domingos Fujii</span> — Advogado ·
              OAB/MT nº 38237/O
            </p>
            <p>Escritório virtual · presencial em Cuiabá (MT) mediante agendamento</p>
            <p className="text-xs text-[#f5efe3]/60">Imagem do escritório meramente ilustrativa.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

type Pain = { label: string; slug: string; guidance: string };

const PAINS: Pain[] = [
  {
    label: "Recebi uma autuação fiscal",
    slug: "tributario",
    guidance:
      "Guarde a notificação e confira o prazo de impugnação e o período cobrado. A análise dos documentos define os caminhos possíveis.",
  },
  {
    label: "Minha conta foi bloqueada por dívida fiscal",
    slug: "execucoes-fiscais",
    guidance:
      "Junte extratos, a origem dos valores e a intimação. Nem todo valor pode ser penhorado; agir com rapidez ajuda a proteger o que a lei resguarda.",
  },
  {
    label: "Problema com arrendamento ou posse rural",
    slug: "agrario",
    guidance:
      "Reúna contrato, documentos do imóvel e registros de benfeitorias. Prazo, devolução da área e indenizações dependem do que foi formalizado.",
  },
  {
    label: "CPR ou dívida do produtor rural",
    slug: "agronegocio",
    guidance:
      "Revise garantias, vencimento e cláusulas da CPR ou do crédito rural antes de renegociar. O contrato define as alternativas.",
  },
  {
    label: "Golpe do Pix ou conflito com o banco",
    slug: "bancario",
    guidance:
      "Avise o banco imediatamente e guarde protocolos, comprovantes e registros da conversa. A rapidez do registro importa na análise.",
  },
  {
    label: "O INSS negou meu benefício",
    slug: "previdenciario",
    guidance:
      "Leia o motivo da negativa e confira documentos e CNIS antes de desistir. Muitas negativas decorrem de prova incompleta.",
  },
  {
    label: "Meu voo atrasou ou foi cancelado",
    slug: "aereo",
    guidance:
      "Guarde cartão de embarque, avisos da companhia, protocolos e recibos de gastos. Sem prova, comprovar o prejuízo fica mais difícil.",
  },
  {
    label: "O plano de saúde negou tratamento",
    slug: "saude",
    guidance:
      "Peça a negativa por escrito e guarde laudo e prescrição médica. A documentação completa é a base da análise do caso.",
  },
  {
    label: "Cobrança ou negativação indevida",
    slug: "consumidor",
    guidance:
      "Guarde o aviso de negativação, protocolos e comprovantes. A contestação depende de prova da cobrança e das tentativas de solução.",
  },
];

export function PainSelector() {
  const [selected, setSelected] = useState<Pain>(PAINS[0]!);
  const area = AREAS.find((a) => a.slug === selected.slug);

  return (
    <section
      aria-labelledby="situacao"
      className="border-b border-[#c9a24b]/25 bg-[#0a0d12] py-16 text-[#f5efe3] sm:py-20"
    >
      <div className="mx-auto w-full max-w-[80rem] px-[5vw] sm:px-8 xl:px-12">
        <p className="text-xs tracking-[0.28em] text-[#c9a24b] uppercase">
          Comece pela sua situação
        </p>
        <h2 id="situacao" className="mt-3 text-3xl sm:text-4xl">
          Qual é a sua situação?
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#f5efe3]/75">
          Escolha a situação mais próxima da sua para ver a área correspondente e uma orientação
          inicial. Conteúdo informativo: cada caso deve ser analisado individualmente.
        </p>
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Situações frequentes">
          {PAINS.map((pain) => (
            <button
              key={pain.slug}
              type="button"
              onClick={() => setSelected(pain)}
              aria-pressed={selected.slug === pain.slug}
              className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a24b] ${
                selected.slug === pain.slug
                  ? "border-[#c9a24b] bg-[#c9a24b] font-semibold text-[#14100a]"
                  : "border-white/25 bg-white/5 text-[#f5efe3] hover:border-[#c9a24b]/70 hover:bg-white/10"
              }`}
            >
              {pain.label}
            </button>
          ))}
        </div>
        <div
          className="mt-8 rounded-2xl border border-[#c9a24b]/40 bg-white/[0.04] p-6 sm:p-8"
          aria-live="polite"
        >
          <p className="text-xs tracking-[0.24em] text-[#c9a24b] uppercase">Área correspondente</p>
          <h3 className="mt-2 text-2xl">{area?.title}</h3>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#f5efe3]/80">
            {selected.guidance}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={whatsappLink(
                `Olá! Minha situação é: ${selected.label.toLowerCase()}. Gostaria de informações sobre atendimento em ${area?.title ?? "uma área do escritório"}.`,
              )}
              {...EXTERNAL_LINK}
              className="wa-react inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#c9a24b] px-6 text-sm font-semibold text-[#14100a] transition-colors hover:bg-[#dbb45e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a24b]"
            >
              <WhatsappIcon className="h-4 w-4" />
              Conversar no WhatsApp
            </a>
            {area && (
              <Link
                to="/areas/$slug"
                params={{ slug: area.slug }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#c9a24b]/60 px-6 text-xs tracking-[0.14em] uppercase transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a24b]"
              >
                Ver a área
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
            <Link
              to="/blog"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-6 text-xs tracking-[0.14em] uppercase transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a24b]"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Biblioteca Fujii
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function OfficeScene() {
  return (
    <section
      aria-labelledby="escritorio-virtual"
      className="bg-[#07090d] py-16 text-[#f5efe3] sm:py-20"
    >
      <div className="mx-auto grid w-full max-w-[80rem] items-center gap-10 px-[5vw] sm:px-8 lg:grid-cols-2 xl:px-12">
        <figure className="relative overflow-hidden rounded-2xl border border-[#c9a24b]/30">
          <img
            src={officeImage800}
            srcSet={`${officeImage800} 800w, ${officeImage} 1600w`}
            sizes="(max-width: 1024px) 100vw, 40rem"
            alt="Sala de atendimento presencial — imagem ilustrativa"
            width={1600}
            height={900}
            loading="lazy"
            decoding="async"
            className="h-auto w-full object-cover"
          />
          <figcaption className="absolute bottom-3 left-3 rounded-full bg-black/70 px-3 py-1 text-xs text-[#f5efe3]">
            Imagem ilustrativa
          </figcaption>
        </figure>
        <div>
          <p className="text-xs tracking-[0.28em] text-[#c9a24b] uppercase">O escritório</p>
          <h2 id="escritorio-virtual" className="mt-3 text-3xl sm:text-4xl">
            Escritório virtual, atendimento com hora marcada
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#f5efe3]/80">
            O atendimento é remoto e, quando o caso pede, presencial em Cuiabá (MT), sempre mediante
            agendamento. Responsável técnico: Dr. Domingos Fujii, advogado, OAB/MT nº 38237/O.
          </p>
          <ul className="mt-6 space-y-2 text-sm leading-relaxed text-[#f5efe3]/80">
            <li>Pós-graduado em Direito Tributário e Processo Tributário</li>
            <li>Pós-graduado em Direito Administrativo, Licitações e Contratos</li>
            <li>Sigilo profissional e tratamento de dados conforme a LGPD</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    icon: MessagesSquare,
    title: "1. Primeiro contato",
    text: "Você descreve a situação pelo WhatsApp, chat do site, formulário ou e-mail, sem enviar documentos sensíveis nesta etapa.",
  },
  {
    icon: FileSearch,
    title: "2. Análise individual",
    text: "O escritório examina documentos e prazos, e explica alternativas, custos e riscos em linguagem acessível.",
  },
  {
    icon: CalendarCheck,
    title: "3. Atendimento agendado",
    text: "Com a análise feita, o atendimento é agendado presencialmente em Cuiabá (MT) ou de forma remota, conforme o caso.",
  },
];

export function HowItWorks() {
  return (
    <section
      aria-labelledby="como-funciona"
      className="border-y border-[#c9a24b]/25 bg-[#07090d] py-16 text-[#f5efe3] sm:py-20"
    >
      <div className="mx-auto w-full max-w-[80rem] px-[5vw] sm:px-8 xl:px-12">
        <p className="text-xs tracking-[0.28em] text-[#c9a24b] uppercase">Como funciona</p>
        <h2 id="como-funciona" className="mt-3 text-3xl sm:text-4xl">
          Três passos, com sigilo em todos eles
        </h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="border-t border-[#c9a24b]/50 pt-5">
              <Icon className="h-5 w-5 text-[#c9a24b]" aria-hidden="true" />
              <h3 className="mt-3 text-xl">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#f5efe3]/80">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 max-w-3xl text-xs leading-relaxed text-[#f5efe3]/65">
          Conteúdo informativo, conforme o Código de Ética e Disciplina da OAB e o Provimento nº
          205/2021. Não há promessa de resultado; cada situação exige análise individual. Dados
          pessoais são tratados conforme a LGPD (Lei nº 13.709/2018) e o sigilo profissional.
        </p>
      </div>
    </section>
  );
}
