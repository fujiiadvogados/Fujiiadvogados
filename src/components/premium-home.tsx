import { useRef, useState, type PointerEvent } from "react";
import { Link } from "@tanstack/react-router";

import officeImage from "@/assets/escritorio-ilustrativo.webp";
import officeImage800 from "@/assets/escritorio-ilustrativo-800.webp";

/*
 * Home escura/mascarada aprovada pelo Dr. Domingos: fundo quase preto/dourado,
 * escritório, nome só no topo e janela de luz que segue cursor/toque.
 * Logo existente, Dr. Domingos D. S. Fujii - Advogado - OAB/MT n.° 38237/O,
 * WhatsApp e chat ficam só no cabeçalho: a abertura não repete chamadas de contato.
 * Tom institucional (pedido de 2026-12-27): sem frase de efeito, sem apelo de urgência.
 */

export function PremiumHero() {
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
            background: `radial-gradient(34rem circle at ${light.x}% ${light.y}%, rgba(168,123,60,0.16), transparent 65%)`,
          }}
        />
        <div className="relative">
          {/* Escritório; o nome aparece só no logo do cabeçalho */}
          <figure className="relative overflow-hidden rounded-2xl border border-[#a87b3c]/30">
            <img
              src={officeImage}
              srcSet={`${officeImage800} 800w, ${officeImage} 1600w`}
              sizes="(max-width: 640px) 100vw, 80rem"
              alt="Imagem ilustrativa de uma sala de reunião"
              width={1600}
              height={900}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="h-[clamp(14rem,38vw,26rem)] w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090d]/70 via-transparent to-transparent"
            />
          </figure>

          <h1 className="mt-6 max-w-2xl text-3xl leading-tight text-balance sm:text-5xl">
            Advocacia e consultoria jurídica
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#f5efe3]/80 sm:text-lg">
            Atuação consultiva e contenciosa nas principais áreas do Direito, com atendimento
            presencial mediante agendamento e atendimento remoto em todo o território nacional.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              to="/"
              hash="areas"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-medium text-[#f5efe3]/90 ring-1 ring-white/25 ring-inset transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a87b3c]"
            >
              Áreas de atuação
            </Link>
            <Link
              to="/quem-somos"
              className="inline-flex min-h-12 items-center justify-center rounded-full px-7 text-sm font-medium text-[#f5efe3]/90 ring-1 ring-white/25 ring-inset transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a87b3c]"
            >
              Quem somos
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#a87b3c]/30 pt-6 text-sm text-[#f5efe3]/85">
            <p className="font-semibold text-[#f5efe3]">
              <span className="inline-flex flex-wrap items-baseline gap-x-2">
                <span className="whitespace-nowrap">Dr. Domingos D. S. Fujii</span>
                <span className="whitespace-nowrap">- Advogado -</span>
                <span className="whitespace-nowrap">OAB/MT n.° 38237/O</span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
