import {
  Briefcase,
  HandHeart,
  HeartPulse,
  Landmark,
  Scale,
  ShoppingBag,
  Trees,
  Wheat,
  type LucideIcon,
} from "lucide-react";

/** Ícone de cada área (blog e site usam os mesmos). */
export const AREA_ICONS: Record<string, LucideIcon> = {
  civil: Scale,
  trabalhista: Briefcase,
  previdenciario: HandHeart,
  consumidor: ShoppingBag,
  tributario: Landmark,
  agrario: Trees,
  agronegocio: Wheat,
  saude: HeartPulse,
};

export const areaIcon = (slug: string): LucideIcon => AREA_ICONS[slug] ?? Scale;
