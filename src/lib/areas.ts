import practiceAreas from "../../packages/shared/practice-areas.json";

import { responsiveImage } from "./images";

export type Faq = { q: string; a: string };

export type Area = {
  slug: string;
  /** Nome técnico da área (uso jurídico e SEO). */
  title: string;
  /** Nome comercial, focado no benefício ao cliente. */
  commercial: string;
  promise: string;
  text: string;
  problem: string;
  solution: string;
  /** Foto da área (reserva), versões por largura e imagem de compartilhamento (1200x630). */
  image: string;
  imageSrcSet: string;
  shareImage: string;
  alt: string;
  /** Subáreas de atuação dentro da área. */
  subareas: string[];
  faq: Faq[];
};

type RawArea = {
  slug: string;
  title: string;
  commercial: string;
  promise: string;
  description: string;
  problem: string;
  solution: string;
  subareas: string[];
  faq: Faq[];
};

/** Nome do arquivo em src/assets (ver scripts/gen-images.py). */
const IMAGES: Record<string, string> = {
  tributario: "area-tributario",
  "execucoes-fiscais": "area-execucoes",
  agrario: "area-credito-rural",
  agronegocio: "area-agronegocio",
  bancario: "area-bancario",
  previdenciario: "area-previdenciario",
  aereo: "area-aereo",
  saude: "area-medico",
  consumidor: "area-consumidor",
};

export const AREAS: Area[] = (practiceAreas as RawArea[]).map((area) => {
  const file = IMAGES[area.slug] ?? "area-tributario";
  const photo = responsiveImage(file);
  return {
    slug: area.slug,
    title: area.title,
    commercial: area.commercial,
    promise: area.promise,
    text: area.description,
    problem: area.problem,
    solution: area.solution,
    image: photo.src,
    imageSrcSet: photo.srcSet,
    shareImage: `/og/${file}.jpg`,
    alt: `${area.title} — Fujii Advocacia & Consultoria Jurídica`,
    subareas: area.subareas,
    faq: area.faq,
  };
});

export const getArea = (slug: string) => AREAS.find((a) => a.slug === slug);

/** Imagem de compartilhamento da área (blog e site usam os mesmos slugs). */
export const areaShareImage = (slug: string) => getArea(slug)?.shareImage ?? "/og/padrao.jpg";
