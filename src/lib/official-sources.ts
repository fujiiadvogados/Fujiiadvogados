/**
 * Legislação e repositórios oficiais de jurisprudência por área (links permanentes).
 * Só endereços oficiais; conferidos na prévia em /api/public/verificar-fontes.
 */
export type OfficialLink = { label: string; url: string };

const P = "https://www.planalto.gov.br/ccivil_03";

export const COURT_REPOSITORIES: OfficialLink[] = [
  { label: "STF · Súmulas", url: "https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp" },
  { label: "STF · Repercussão geral", url: "https://portal.stf.jus.br/jurisprudenciaRepercussao/" },
  { label: "STJ · Súmulas", url: "https://scon.stj.jus.br/SCON/sumstj/" },
  {
    label: "STJ · Recursos repetitivos",
    url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/",
  },
];

export const OFFICIAL_LINKS: Record<string, OfficialLink[]> = {
  // Temas só do blog (Civil e Trabalho).
  civil: [
    { label: "Código Civil (Lei 10.406/2002)", url: `${P}/leis/2002/l10406compilada.htm` },
    { label: "Lei do Inquilinato (Lei 8.245/1991)", url: `${P}/leis/l8245.htm` },
  ],
  trabalhista: [
    {
      label: "Consolidação das Leis do Trabalho (Decreto-Lei 5.452/1943)",
      url: `${P}/decreto-lei/del5452compilado.htm`,
    },
    {
      label: "Reforma Trabalhista (Lei 13.467/2017)",
      url: `${P}/_ato2015-2018/2017/lei/l13467.htm`,
    },
    {
      label: "Lei da Terceirização e do Trabalho Temporário (Lei 6.019/1974)",
      url: `${P}/leis/l6019.htm`,
    },
  ],
  "execucoes-fiscais": [
    { label: "Lei de Execução Fiscal (Lei 6.830/1980)", url: `${P}/leis/l6830.htm` },
    {
      label: "Lei da Transação Tributária (Lei 13.988/2020)",
      url: `${P}/_ato2019-2022/2020/lei/l13988.htm`,
    },
    { label: "Código Tributário Nacional (Lei 5.172/1966)", url: `${P}/leis/l5172compilado.htm` },
  ],
  bancario: [
    { label: "Lei do Sistema Financeiro Nacional (Lei 4.595/1964)", url: `${P}/leis/l4595.htm` },
    { label: "Lei do Crédito Consignado (Lei 10.820/2003)", url: `${P}/leis/2003/l10.820.htm` },
    {
      label: "Lei do Superendividamento (Lei 14.181/2021)",
      url: `${P}/_ato2019-2022/2021/lei/l14181.htm`,
    },
  ],
  aereo: [
    {
      label: "Código Brasileiro de Aeronáutica (Lei 7.565/1986)",
      url: `${P}/leis/l7565compilado.htm`,
    },
    {
      label: "Código de Defesa do Consumidor (Lei 8.078/1990)",
      url: `${P}/leis/l8078compilado.htm`,
    },
  ],
  previdenciario: [
    { label: "Lei de Benefícios (Lei 8.213/1991)", url: `${P}/leis/l8213cons.htm` },
    { label: "LOAS (Lei 8.742/1993)", url: `${P}/leis/l8742.htm` },
    {
      label: "Reforma da Previdência (EC 103/2019)",
      url: `${P}/constituicao/emendas/emc/emc103.htm`,
    },
  ],
  consumidor: [
    {
      label: "Código de Defesa do Consumidor (Lei 8.078/1990)",
      url: `${P}/leis/l8078compilado.htm`,
    },
    {
      label: "Lei do Superendividamento (Lei 14.181/2021)",
      url: `${P}/_ato2019-2022/2021/lei/l14181.htm`,
    },
  ],
  tributario: [
    { label: "Código Tributário Nacional (Lei 5.172/1966)", url: `${P}/leis/l5172compilado.htm` },
    { label: "Reforma Tributária (EC 132/2023)", url: `${P}/constituicao/emendas/emc/emc132.htm` },
  ],
  agrario: [
    { label: "Estatuto da Terra (Lei 4.504/1964)", url: `${P}/leis/l4504.htm` },
    { label: "Lei da Reforma Agrária (Lei 8.629/1993)", url: `${P}/leis/l8629.htm` },
    {
      label: "Regulamento dos contratos agrários (Decreto 59.566/1966)",
      url: `${P}/decreto/antigos/d59566.htm`,
    },
  ],
  agronegocio: [
    { label: "Cédula de Produto Rural (Lei 8.929/1994)", url: `${P}/leis/l8929.htm` },
    {
      label: "Lei de Recuperação Judicial e Falência (Lei 11.101/2005)",
      url: `${P}/_ato2004-2006/2005/lei/l11101.htm`,
    },
    { label: "Lei do Agro (Lei 13.986/2020)", url: `${P}/_ato2019-2022/2020/lei/l13986.htm` },
  ],
  saude: [
    { label: "Lei dos Planos de Saúde (Lei 9.656/1998)", url: `${P}/leis/l9656.htm` },
    {
      label: "Lei 14.454/2022 (cobertura além do rol)",
      url: `${P}/_ato2019-2022/2022/lei/l14454.htm`,
    },
    { label: "Lei Orgânica da Saúde (Lei 8.080/1990)", url: `${P}/leis/l8080.htm` },
  ],
};

/**
 * Fontes oficiais mostradas no rodapé da análise. Se a análise não tiver nenhuma cadastrada
 * (ex.: publicada pelo painel editorial), usa a legislação oficial da área.
 */
export function articleSources(article: { area: string; officialSources?: OfficialLink[] }): {
  links: OfficialLink[];
  fromArea: boolean;
} {
  const own = (article.officialSources ?? []).filter((s) => s.url.startsWith("https://"));
  if (own.length) return { links: own, fromArea: false };
  return { links: OFFICIAL_LINKS[article.area] ?? COURT_REPOSITORIES, fromArea: true };
}

/** Domínio da fonte, sem "www.", para o leitor ver de onde vem o link. */
export function sourceHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
