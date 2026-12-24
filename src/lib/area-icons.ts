import {
  Gavel,
  HandHeart,
  HeartPulse,
  Landmark,
  Plane,
  Scale,
  ShoppingBag,
  Trees,
  Wallet,
  Wheat,
  type LucideIcon,
} from "lucide-react";

/** Ícone de cada área (blog e site usam os mesmos). */
export const AREA_ICONS: Record<string, LucideIcon> = {
  tributario: Landmark,
  "execucoes-fiscais": Gavel,
  agrario: Trees,
  agronegocio: Wheat,
  bancario: Wallet,
  previdenciario: HandHeart,
  aereo: Plane,
  saude: HeartPulse,
  consumidor: ShoppingBag,
  // Áreas antigas: só para análises já publicadas.
  civil: Scale,
  trabalhista: Scale,
};

export const areaIcon = (slug: string): LucideIcon => AREA_ICONS[slug] ?? Scale;
