import practiceAreas from "../../packages/shared/practice-areas.json";

import imgPrevidenciario from "@/assets/area-previdenciario.jpg";
import imgTributario from "@/assets/area-tributario.jpg";
import imgExecucoes from "@/assets/area-execucoes.jpg";
import imgAgrario from "@/assets/area-agronegocio.jpg";
import imgAgronegocio from "@/assets/area-credito-rural.jpg";
import imgBancario from "@/assets/area-consumidor.jpg";
import imgAereo from "@/assets/area-aereo.jpg";
import imgSaude from "@/assets/area-medico.jpg";
import imgConsumidor from "@/assets/area-concessionarias.jpg";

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
  image: string;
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

const IMAGES: Record<string, string> = {
  tributario: imgTributario,
  "execucoes-fiscais": imgExecucoes,
  agrario: imgAgrario,
  agronegocio: imgAgronegocio,
  bancario: imgBancario,
  previdenciario: imgPrevidenciario,
  aereo: imgAereo,
  saude: imgSaude,
  consumidor: imgConsumidor,
};

export const AREAS: Area[] = (practiceAreas as RawArea[]).map((area) => ({
  slug: area.slug,
  title: area.title,
  commercial: area.commercial,
  promise: area.promise,
  text: area.description,
  problem: area.problem,
  solution: area.solution,
  image: IMAGES[area.slug] ?? imgTributario,
  alt: `${area.title} — Fujii Advocacia & Consultoria Jurídica`,
  subareas: area.subareas,
  faq: area.faq,
}));

export const getArea = (slug: string) => AREAS.find((a) => a.slug === slug);
