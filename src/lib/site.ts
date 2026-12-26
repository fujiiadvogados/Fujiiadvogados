/** Endereço oficial com www: o domínio sem www redireciona para ele na Vercel. */
export const SITE_URL = "https://www.fujiiadvogados.com.br";

/** Número oficial (WhatsApp e telefone): código do país + DDD + número, só dígitos. */
export const PHONE_E164_DIGITS = "5565992348575";
export const PHONE_LABEL = "+55 (65) 99234-8575";
export const PHONE_HREF = `tel:+${PHONE_E164_DIGITS}`;
export const EMAIL = "atendimento@fujiiadvogados.com.br";

/** Endereço profissional do escritório (fonte única para página, rodapé e dados estruturados). */
export const ADDRESS = {
  street: "Rua Quatro, n° 53",
  neighborhood: "Altos do Cerrado",
  city: "Cuiabá",
  state: "Mato Grosso",
  stateCode: "MT",
  country: "Brasil",
  countryCode: "BR",
} as const;

export const ADDRESS_LINES: string[] = [
  `${ADDRESS.street} — ${ADDRESS.neighborhood}`,
  `${ADDRESS.city} — ${ADDRESS.state}, ${ADDRESS.country}`,
];

export const OFFICE_HOURS = "Segunda a sexta, das 8h às 18h (horário de Cuiabá).";

/*
 * Coordenadas do escritório informadas pelo responsável em 31/10/2026.
 * Usadas no lugar da busca textual: a busca por "Rua Quatro, 53" apontava para o
 * centro do "Residencial Altos do Cerrado", e não para o escritório.
 */
export const OFFICE_COORDS = { lat: -15.6048971, lng: -55.9929694 } as const;
const MAPS_POINT = `${OFFICE_COORDS.lat},${OFFICE_COORDS.lng}`;
/** "Ver no mapa" */
export const MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${MAPS_POINT}`;
/** "Como chegar" (rota a partir da localização do visitante) */
export const MAPS_DIRECTIONS_LINK = `https://www.google.com/maps/dir/?api=1&destination=${MAPS_POINT}`;
/*
 * Mapa da página, só com a vista centrada no escritório (sem "q=").
 * Com "q=<coordenadas>" o Google trata o ponto como um lugar cadastrado, tenta abrir a ficha
 * dele e, como a ficha não existe, mostra "Place info couldn't load" por cima do mapa.
 * O pino é desenhado pelo site, no centro (ver location-map.tsx).
 */
export const MAPS_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d1900" +
  `!2d${OFFICE_COORDS.lng}!3d${OFFICE_COORDS.lat}` +
  "!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1spt-BR!2sbr";

/** Link wa.me com mensagem inicial (texto codificado para URL). */
export const whatsappLink = (text: string) =>
  `https://wa.me/${PHONE_E164_DIGITS}?text=${encodeURIComponent(text)}`;

export const WHATSAPP_LINK = whatsappLink(
  "Olá! Gostaria de agendar um atendimento com a Fujii Advocacia & Consultoria Jurídica.",
);

export const areaLink = (area: string) =>
  whatsappLink(`Olá! Gostaria de informações sobre atendimento em ${area}.`);

/** Atributos para links externos que abrem em nova aba. */
export const EXTERNAL_LINK = { target: "_blank", rel: "noopener noreferrer" } as const;

export const SOCIAL = {
  // Endereço já existente no projeto; nome informado: "Fujii Advogados" (pendente de confirmação)
  facebook: "https://www.facebook.com/fujiiadvogados",
  instagram: "https://www.instagram.com/fujiiadvogados/",
  // O Threads usa o mesmo nome de usuário do Instagram.
  threads: "https://www.threads.com/@fujiiadvogados",
  tiktok: "https://www.tiktok.com/@fujii.advogados",
  blog: `${SITE_URL}/blog`,
};

export const SOCIAL_HANDLES = {
  facebook: "Fujii Advogados",
  instagram: "@fujiiadvogados",
  threads: "@fujiiadvogados",
  tiktok: "@fujii.advogados",
};

export const FIRM_NAME = "Fujii Advocacia & Consultoria Jurídica";

type NavItem = {
  to: "/" | "/areas" | "/quem-somos" | "/etica" | "/blog";
  hash?: string;
  label: string;
};

/**
 * Menu principal: a logo leva à página inicial; a localização fica junto do contato.
 * O contato NÃO entra nesta lista: ele tem um único acesso, o botão "Entre em contato"
 * do cabeçalho (e do menu do celular), para não repetir a mesma função em dois lugares.
 */
export const NAV: NavItem[] = [
  { to: "/areas", label: "Áreas de atuação" },
  { to: "/quem-somos", label: "Quem somos" },
  { to: "/etica", label: "Ética e valores" },
  { to: "/blog", label: "Blog" },
];

/** Base da API do backend Express (contato por e-mail). */
export const API_URL = (import.meta.env["VITE_API_URL"] as string | undefined) ?? "";

/**
 * Chat do site ligado à central de atendimento do CRM (rotas públicas /api/webchat do CRM).
 * Endereço público, não é segredo. O chat só oferece a conversa com a equipe quando o CRM responde que está ligado.
 */
export const CRM_WEBCHAT_URL =
  (import.meta.env["VITE_CRM_WEBCHAT_URL"] as string | undefined) ??
  "https://fujii-legal-intelligence-crm.vercel.app/api/webchat";
