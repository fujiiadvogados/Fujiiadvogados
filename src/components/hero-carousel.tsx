import { useCallback, useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, type LucideIcon } from "lucide-react";

import emblem from "@/assets/brand-symbol-gold.svg";
import wordmark from "@/assets/brand-wordmark-gold.svg";
import { areaIcon } from "@/lib/area-icons";
import { AREAS } from "@/lib/areas";
import { FIRM_NAME } from "@/lib/site";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { responsiveImage } from "@/lib/images";

const AUTOPLAY_MS = 7000;
/*
 * Largura em que a foto 3:2 é de fato exibida: no celular ela cobre só a faixa do alto; a partir de
 * 768 px cobre a altura do slide (até 38rem) e pode ficar mais larga que a tela.
 */
const PHOTO_SIZES = "(min-width: 768px) max(100vw, 57rem), max(100vw, 27rem)";
const PHOTO = responsiveImage("hero-institucional");

type Slide = {
  key: string;
  eyebrow: string;
  /** Ícone da área, ao lado do rótulo. */
  icon?: LucideIcon;
  title: string;
  text: string;
  image: string;
  imageSrcSet: string;
  /** Escudo do escritório em vetor, sobre a foto (nítido em qualquer tamanho de tela). */
  emblem?: string;
  /** Escrita do logo em vetor (linhas e "&" no meio), no lugar do texto `eyebrow`. */
  wordmark?: string;
  /** Rótulo e destino do botão principal. */
  primary: { label: string } & ({ to: "/"; hash: string } | { to: "/areas/$slug"; slug: string });
};

const SLIDES: Slide[] = [
  {
    key: "institucional",
    eyebrow: FIRM_NAME,
    title: "Advocacia e consultoria jurídica",
    text: "Atuação consultiva e contenciosa em nove áreas do Direito, com atendimento presencial em Cuiabá (MT) e remoto para todo o Brasil.",
    image: PHOTO.src,
    imageSrcSet: PHOTO.srcSet,
    emblem,
    wordmark,
    primary: { label: "Conheça nossas áreas de atuação", to: "/", hash: "areas" },
  },
  ...AREAS.map<Slide>((a) => ({
    key: a.slug,
    eyebrow: "Área de atuação",
    icon: areaIcon(a.slug),
    title: a.title,
    text: a.promise,
    image: a.image,
    imageSrcSet: a.imageSrcSet,
    primary: { label: "Conheça esta área", to: "/areas/$slug", slug: a.slug },
  })),
];

export function HeroCarousel() {
  const reducedMotion = usePrefersReducedMotion();
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 30 });
  const [selected, setSelected] = useState(0);
  // Fotos já pedidas: a primeira vem no HTML; as vizinhas do slide atual entram depois que a
  // página fica pronta. Assim o celular não baixa as dez fotos de uma vez ao abrir o site.
  const [photos, setPhotos] = useState<ReadonlySet<number>>(() => new Set([0]));
  // O texto só entra animado depois da primeira troca: o slide inicial aparece pronto, sem atraso.
  const [moved, setMoved] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);

  // Os controles só funcionam depois que o Embla inicializa (após a hidratação do React).
  // Até lá eles são renderizados desabilitados — no HTML do servidor inclusive —, para não
  // parecerem disponíveis e descartarem o clique.
  const ready = emblaApi !== undefined;
  const playing = !userPaused && !reducedMotion;
  const autoplayActive = playing && !interacting;

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => {
      const current = emblaApi.selectedScrollSnap();
      const count = SLIDES.length;
      setSelected(current);
      setPhotos(
        (prev) => new Set([...prev, (current + count - 1) % count, current, (current + 1) % count]),
      );
    };
    onSelect();
    const onMove = () => setMoved(true);
    emblaApi.on("select", onSelect);
    emblaApi.on("select", onMove);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("select", onMove);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || !autoplayActive) return;
    const id = window.setInterval(() => emblaApi.scrollNext(), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [emblaApi, autoplayActive, selected]);

  const scrollPrev = useCallback(
    () => emblaApi?.scrollPrev(reducedMotion),
    [emblaApi, reducedMotion],
  );
  const scrollNext = useCallback(
    () => emblaApi?.scrollNext(reducedMotion),
    [emblaApi, reducedMotion],
  );
  const scrollTo = useCallback(
    (i: number) => emblaApi?.scrollTo(i, reducedMotion),
    [emblaApi, reducedMotion],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!ready) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollNext();
    }
  };

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques do escritório"
      onKeyDown={onKeyDown}
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setInteracting(false);
      }}
      className="relative isolate mx-2 mt-2 overflow-hidden rounded-3xl bg-[var(--hero-base)] text-primary-foreground shadow-lift sm:mx-3 sm:mt-3 sm:rounded-[2rem] xl:mx-5"
    >
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex touch-pan-y" aria-live={autoplayActive ? "off" : "polite"}>
          {SLIDES.map((slide, i) => (
            <HeroSlide
              key={slide.key}
              slide={slide}
              index={i}
              isActive={i === selected}
              isFirst={i === 0}
              animate={moved && i === selected}
              showPhoto={photos.has(i)}
            />
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
        <div className="mx-auto w-full max-w-[80rem] px-[5vw] pb-6 sm:px-8 xl:px-12 short:pb-3">
          <div className="pointer-events-auto inline-flex items-center rounded-full bg-[var(--hero-base)]/70 p-1 ring-1 ring-white/15 backdrop-blur-md">
            <ControlButton label="Slide anterior" onClick={scrollPrev} disabled={!ready}>
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </ControlButton>

            {/* No celular os dez marcadores não cabem com área de toque confortável: mostra a contagem */}
            <span
              aria-hidden="true"
              className="min-w-16 text-center text-sm tracking-[0.12em] tabular-nums text-primary-foreground/85 sm:hidden"
            >
              {selected + 1} / {SLIDES.length}
            </span>
            <div role="group" aria-label="Escolher slide" className="hidden items-center sm:flex">
              {SLIDES.map((slide, i) => (
                <button
                  key={slide.key}
                  type="button"
                  onClick={() => scrollTo(i)}
                  disabled={!ready}
                  aria-label={`Slide ${i + 1} de ${SLIDES.length}: ${slide.title}`}
                  aria-current={i === selected ? "true" : undefined}
                  className="group inline-flex h-11 w-7 items-center justify-center disabled:cursor-default disabled:opacity-40"
                >
                  <span
                    aria-hidden="true"
                    className={`block rounded-full transition-all duration-300 motion-reduce:transition-none ${
                      i === selected
                        ? "size-3 bg-gold ring-4 ring-gold/25"
                        : "size-2 bg-primary-foreground/50 group-hover:bg-primary-foreground"
                    }`}
                  />
                </button>
              ))}
            </div>

            <ControlButton label="Próximo slide" onClick={scrollNext} disabled={!ready}>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </ControlButton>

            {!reducedMotion && (
              <ControlButton
                label={playing ? "Pausar rotação automática" : "Retomar rotação automática"}
                onClick={() => setUserPaused((v) => !v)}
                disabled={!ready}
              >
                {playing ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )}
              </ControlButton>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

type HeroSlideProps = {
  slide: Slide;
  index: number;
  isActive: boolean;
  isFirst: boolean;
  animate: boolean;
  showPhoto: boolean;
};

function HeroSlide({ slide, index, isActive, isFirst, animate, showPhoto }: HeroSlideProps) {
  const Heading = isFirst ? "h1" : "h2";
  const Icon = slide.icon;
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} de ${SLIDES.length}`}
      inert={!isActive}
      className="relative min-w-0 shrink-0 grow-0 basis-full"
    >
      {/*
       * Celular: foto livre no alto e texto embaixo. A partir de 768 px: foto no slide inteiro,
       * com o texto à esquerda sobre o véu e o lado direito livre.
       */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 overflow-hidden h-50 compact:h-42 sm:h-72 md:h-full short:h-full"
      >
        {showPhoto && (
          <img
            src={slide.image}
            srcSet={slide.imageSrcSet}
            sizes={PHOTO_SIZES}
            alt=""
            width={1200}
            height={800}
            loading="eager"
            fetchPriority={isFirst ? "high" : "low"}
            decoding="async"
            className={`h-full w-full object-cover object-center transition-transform duration-[9000ms] ease-out motion-reduce:transition-none ${isActive ? "motion-safe:scale-106" : ""}`}
          />
        )}
        <div className="hero-veil absolute inset-0" />
      </div>

      {slide.emblem && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 mx-auto flex h-44 w-full compact:h-36 max-w-[80rem] items-center justify-center px-[5vw] sm:h-64 sm:px-8 md:h-full md:justify-end md:pb-12 xl:px-24 short:h-full short:items-start short:justify-end short:pt-6"
        >
          <div className="relative">
            <div className="hero-glow absolute -inset-[40%]" />
            <img
              src={slide.emblem}
              alt=""
              width={257}
              height={325}
              decoding="async"
              className="relative h-34 w-auto compact:h-28 sm:h-52 md:h-[19rem] lg:h-[24rem] xl:h-[27rem] wide:h-[32rem] short:h-44"
            />
          </div>
        </div>
      )}

      <div className="relative mx-auto flex w-full max-w-[80rem] flex-col justify-start px-[5vw] pt-46 pb-24 compact:pt-38 sm:px-8 sm:pt-68 md:min-h-[36rem] md:justify-center md:pt-20 md:pb-28 lg:min-h-[38rem] xl:px-12 wide:min-h-[min(50rem,75svh)] short:min-h-0 short:justify-center short:pt-6 short:pb-18">
        <div
          className={`md:max-w-[26rem] lg:max-w-xl xl:max-w-2xl short:max-w-[31rem] ${animate ? "hero-enter" : ""}`}
        >
          {slide.wordmark ? (
            <img
              src={slide.wordmark}
              alt={slide.eyebrow}
              width={1028}
              height={229}
              decoding="async"
              className="mx-auto mb-7 h-auto w-full max-w-[19rem] sm:max-w-[22rem] md:mx-0 lg:max-w-[25rem] short:mx-0 short:mb-4 short:max-w-[15rem]"
            />
          ) : (
            <p className="inline-flex items-center gap-2.5 text-sm font-medium text-gold-soft">
              {Icon && (
                <span className="grid size-10 place-items-center rounded-full bg-gold/20 text-gold ring-1 ring-gold/40 short:size-8">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
              )}
              {slide.eyebrow}
            </p>
          )}
          <Heading className="mt-5 text-4xl leading-[1.05] text-balance text-primary-foreground sm:text-5xl lg:text-6xl short:mt-3 short:text-3xl">
            {slide.title}
          </Heading>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-primary-foreground/85 sm:text-lg short:mt-3 short:text-base">
            {slide.text}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap short:mt-4">
            {slide.primary.to === "/" ? (
              <Link to="/" hash={slide.primary.hash} className={primaryCta}>
                {slide.primary.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link to="/areas/$slug" params={{ slug: slide.primary.slug }} className={primaryCta}>
                {slide.primary.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            <Link to="/" hash="contato" className={secondaryCta}>
              Entre em contato
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const primaryCta =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold px-5 text-sm sm:px-7 sm:text-[0.95rem] font-semibold text-[var(--hero-base)] shadow-lg shadow-black/20 transition duration-200 hover:bg-gold-soft motion-safe:hover:-translate-y-0.5";
const secondaryCta =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-white/12 px-5 text-sm sm:px-7 sm:text-[0.95rem] font-medium text-primary-foreground ring-1 ring-white/25 backdrop-blur-md ring-inset transition duration-200 hover:bg-white/20";

type ControlButtonProps = {
  label: string;
  onClick: () => void;
  disabled: boolean;
  children: ReactNode;
};

function ControlButton({ label, onClick, disabled, children }: ControlButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full text-primary-foreground transition-colors enabled:hover:bg-white/15 enabled:hover:text-gold disabled:cursor-default disabled:opacity-40"
    >
      {children}
    </button>
  );
}
