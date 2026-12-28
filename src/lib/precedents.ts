import { getArea } from "./blog-meta";
import { countMatches, indexText } from "./text";

/**
 * Súmulas, teses e decisões do STF e do STJ por área.
 *
 * Regra editorial: o texto de cada item é o enunciado ou a tese OFICIAL, copiado
 * literalmente da fonte do tribunal (link em `url`). Única diferença aceita: acento e trema
 * na grafia atual (Súmulas 149 e 314 do STJ). Não resumir, não reescrever e
 * não incluir precedente sem conferir a redação vigente. Súmula cancelada ou
 * alterada não entra. Inclusões passam pela revisão do Dr. Domingos.
 */
export type PrecedentKind = "Súmula" | "Súmula vinculante" | "Tese";

export type Precedent = {
  id: string;
  court: "STF" | "STJ";
  kind: PrecedentKind;
  /** Identificação curta, ex.: "Súmula 297" ou "Tema 69 da repercussão geral". */
  label: string;
  /** Processo paradigma, quando houver. */
  case?: string;
  /** Enunciado ou tese oficial, literal. */
  text: string;
  /** Resumo do caso concreto, tirado da ementa oficial. */
  facts?: string;
  /** Data do julgamento (AAAA-MM-DD). */
  date?: string;
  url: string;
  /** Áreas do site; a primeira é a principal. */
  areas: string[];
  /** Subárea (slug de library-search), na área principal. */
  topic?: string;
};

const stjSumula = (n: number) => `https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=${n}`;
const stjTema = (n: number) =>
  `https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&cod_tema_inicial=${n}&cod_tema_final=${n}`;
const stfInteiroTeor = (id: number) =>
  `https://portal.stf.jus.br/jurisprudencia/obterInteiroTeor.asp?idDocumento=${id}`;
const stfSumula = (id: number) =>
  `https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=26&sumula=${id}`;

export const precedents: Precedent[] = [
  // Tributário e Processo Tributário
  {
    id: "stf-tema-69",
    court: "STF",
    kind: "Tese",
    label: "Tema 69 da repercussão geral",
    case: "RE 574.706",
    text: "O ICMS não compõe a base de cálculo para a incidência do PIS e da Cofins.",
    facts:
      "O Plenário excluiu o ICMS da base do PIS e da Cofins. Nos embargos de declaração (RE 574.706 ED, j. 13/05/2021), o STF modulou os efeitos da decisão.",
    date: "2017-03-15",
    url: stfInteiroTeor(13709550),
    areas: ["tributario"],
    topic: "tributos-e-creditos",
  },
  {
    id: "stf-sv-8",
    court: "STF",
    kind: "Súmula vinculante",
    label: "Súmula Vinculante 8",
    text: "São inconstitucionais o parágrafo único do artigo 5º do Decreto-Lei nº 1.569/1977 e os artigos 45 e 46 da Lei nº 8.212/1991, que tratam de prescrição e decadência de crédito tributário.",
    url: stfSumula(1209),
    areas: ["tributario", "execucoes-fiscais"],
    topic: "tributos-e-creditos",
  },
  {
    id: "stj-tema-1125",
    court: "STJ",
    kind: "Tese",
    label: "Tema 1125 dos repetitivos",
    case: "REsp 1.896.678 e REsp 1.958.265",
    text: "O ICMS-ST não compõe a base de cálculo da Contribuição ao PIS e da COFINS devidas pelo contribuinte substituído no regime de substituição tributária progressiva.",
    facts:
      "Efeitos a partir de 15/03/2017, data do julgamento do Tema 69 do STF, ressalvadas as ações judiciais e os procedimentos administrativos em curso (embargos de declaração no REsp 1.958.265, DJe 26/06/2024).",
    date: "2023-12-13",
    url: stjTema(1125),
    areas: ["tributario"],
    topic: "tributos-e-creditos",
  },
  {
    id: "stj-tema-1372",
    court: "STJ",
    kind: "Tese",
    label: "Tema 1372 dos repetitivos",
    case: "REsp 2.174.178, REsp 2.181.166 e REsp 2.191.532",
    text: "O ICMS-DIFAL (Diferencial de Alíquotas do Imposto sobre a Circulação de Mercadorias e Serviços) não compõe a base de cálculo da Contribuição ao PIS e da COFINS.",
    facts:
      "Efeitos a partir de 15/03/2017, data do julgamento do Tema 69 do STF, ressalvadas as ações judiciais e os procedimentos administrativos em curso naquela data.",
    date: "2026-08-20",
    url: stjTema(1372),
    areas: ["tributario"],
    topic: "tributos-e-creditos",
  },
  {
    id: "stj-sumula-213",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 213",
    text: "O mandado de segurança constitui ação adequada para a declaração do direito à compensação tributária.",
    date: "1998-09-23",
    url: stjSumula(213),
    areas: ["tributario"],
    topic: "planejamento-e-defesa-fiscal",
  },
  {
    id: "stj-sumula-460",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 460",
    text: "É incabível o mandado de segurança para convalidar a compensação tributária realizada pelo contribuinte.",
    date: "2010-08-25",
    url: stjSumula(460),
    areas: ["tributario"],
    topic: "planejamento-e-defesa-fiscal",
  },
  {
    id: "stj-sumula-461",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 461",
    text: "O contribuinte pode optar por receber, por meio de precatório ou por compensação, o indébito tributário certificado por sentença declaratória transitada em julgado.",
    date: "2010-08-25",
    url: stjSumula(461),
    areas: ["tributario"],
    topic: "tributos-e-creditos",
  },
  {
    id: "stj-tema-1362",
    court: "STJ",
    kind: "Tese",
    label: "Tema 1362 dos repetitivos",
    case: "REsp 2.172.434, REsp 2.153.547, REsp 2.153.817 e REsp 2.153.492",
    text: "Em se tratando de crédito tributário ilíquido reconhecido judicialmente e submetido à compensação administrativa, a disponibilidade jurídica da renda, para fins de incidência do IRPJ e da CSLL, aperfeiçoa-se com o deferimento da habilitação do crédito perante a Receita Federal, independentemente da posterior apresentação de declaração de compensação ou de sua ulterior homologação.",
    facts:
      "Define quando a empresa que ganhou na Justiça um crédito tributário ainda sem valor apurado deve reconhecer a renda para o IRPJ e a CSLL. Acórdão publicado em 22/12/2026, ainda sem trânsito em julgado.",
    date: "2026-12-09",
    url: stjTema(1362),
    areas: ["tributario"],
    topic: "tributos-e-creditos",
  },
  {
    id: "stj-tema-1427",
    court: "STJ",
    kind: "Tese",
    label: "Tema 1427 dos repetitivos",
    case: "REsp 2.223.487, REsp 2.244.357 e REsp 2.202.212",
    text: "Os serviços odontológicos que envolvam procedimento cirúrgico enquadram-se no conceito de 'serviços hospitalares', para fins de aplicação dos percentuais reduzidos do art. 15, § 1º, III, 'a', e do art. 20, ambos da Lei n. 9.249/1995, na redação da Lei n. 11.727/2008, desde que a prestadora esteja organizada sob a forma de sociedade empresária e atenda às normas da Agência Nacional de Vigilância Sanitária.",
    facts:
      "Trata dos percentuais do IRPJ e da CSLL no lucro presumido para clínicas odontológicas. Acórdão publicado em 18/12/2026, ainda sem trânsito em julgado.",
    date: "2026-12-09",
    url: stjTema(1427),
    areas: ["tributario"],
    topic: "tributos-e-creditos",
  },
  {
    id: "stj-tema-1412",
    court: "STJ",
    kind: "Tese",
    label: "Tema 1412 dos repetitivos",
    case: "REsp 2.221.794, REsp 2.221.800 e REsp 2.223.143",
    text: "Descontos e bonificações concedidos pelo fornecedor ao varejista, vinculados à operação de compra e venda e, ainda que condicionados a contrapartidas comerciais inerentes à formação do preço, constituem parcelas redutoras do custo de aquisição, não compondo a base de cálculo do PIS e da Cofins devidas pelo adquirente; ressalvam-se, exclusivamente, as bonificações em dinheiro efetivamente percebidas como ingresso patrimonial novo, positivo e definitivo.",
    facts:
      "Trata dos acordos comerciais entre fornecedores e o varejo. Acórdão publicado em 16/12/2026, ainda sem trânsito em julgado.",
    date: "2026-11-11",
    url: stjTema(1412),
    areas: ["tributario"],
    topic: "tributos-e-creditos",
  },

  // Execuções Fiscais
  {
    id: "stj-sumula-435",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 435",
    text: "Presume-se dissolvida irregularmente a empresa que deixar de funcionar no seu domicílio fiscal, sem comunicação aos órgãos competentes, legitimando o redirecionamento da execução fiscal para o sócio-gerente.",
    date: "2010-04-14",
    url: stjSumula(435),
    areas: ["execucoes-fiscais"],
    topic: "execucao-fiscal",
  },
  {
    id: "stj-tema-981",
    court: "STJ",
    kind: "Tese",
    label: "Tema 981 dos repetitivos",
    case: "REsp 1.643.944, REsp 1.645.281 e REsp 1.645.333",
    text: "O redirecionamento da execução fiscal, quando fundado na dissolução irregular da pessoa jurídica executada ou na presunção de sua ocorrência, pode ser autorizado contra o sócio ou o terceiro não sócio, com poderes de administração na data em que configurada ou presumida a dissolução irregular, ainda que não tenha exercido poderes de gerência quando ocorrido o fato gerador do tributo não adimplido, conforme art. 135, III, do CTN.",
    date: "2022-05-25",
    url: stjTema(981),
    areas: ["execucoes-fiscais"],
    topic: "execucao-fiscal",
  },
  {
    id: "stj-sumula-393",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 393",
    text: "A exceção de pré-executividade é admissível na execução fiscal relativamente às matérias conhecíveis de ofício que não demandem dilação probatória.",
    date: "2009-09-23",
    url: stjSumula(393),
    areas: ["execucoes-fiscais"],
    topic: "defesas-na-execucao-fiscal",
  },
  {
    id: "stj-tema-961",
    court: "STJ",
    kind: "Tese",
    label: "Tema 961 dos repetitivos",
    case: "REsp 1.358.837, REsp 1.764.349 e REsp 1.764.405",
    text: "Observado o princípio da causalidade, é cabível a fixação de honorários advocatícios, em exceção de pré-executividade, quando o sócio é excluído do polo passivo da execução fiscal, que não é extinta.",
    date: "2021-03-10",
    url: stjTema(961),
    areas: ["execucoes-fiscais"],
    topic: "defesas-na-execucao-fiscal",
  },
  {
    id: "stj-sumula-392",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 392",
    text: "A Fazenda Pública pode substituir a certidão de dívida ativa (CDA) até a prolação da sentença de embargos, quando se tratar de correção de erro material ou formal, vedada a modificação do sujeito passivo da execução.",
    date: "2009-09-23",
    url: stjSumula(392),
    areas: ["execucoes-fiscais"],
    topic: "defesas-na-execucao-fiscal",
  },
  {
    id: "stj-sumula-314",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 314",
    text: "Em execução fiscal, não localizados bens penhoráveis, suspende-se o processo por um ano, findo o qual se inicia o prazo da prescrição quinquenal intercorrente.",
    date: "2005-12-12",
    url: stjSumula(314),
    areas: ["execucoes-fiscais"],
    topic: "defesas-na-execucao-fiscal",
  },
  {
    id: "stj-tema-1393",
    court: "STJ",
    kind: "Tese",
    label: "Tema 1393 dos repetitivos",
    case: "REsp 2.237.254 e REsp 2.227.141",
    text: "O redirecionamento da execução fiscal contra o espólio ou os sucessores só é admitido quando o falecimento do contribuinte ocorrer depois de ele ter sido devidamente citado nos respectivos autos.",
    facts:
      "O STJ decidiu se a cobrança pode seguir contra o espólio ou os herdeiros quando o devedor morre antes de ser citado. Trânsito em julgado em 23/10/2026.",
    date: "2026-08-20",
    url: stjTema(1393),
    areas: ["execucoes-fiscais"],
    topic: "execucao-fiscal",
  },

  // Agrário
  {
    id: "stj-sumula-354",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 354",
    text: "A invasão do imóvel é causa de suspensão do processo expropriatório para fins de reforma agrária.",
    date: "2008-06-25",
    url: stjSumula(354),
    areas: ["agrario"],
    topic: "propriedade-rural",
  },
  {
    id: "stj-sumula-637",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 637",
    text: "O ente público detém legitimidade e interesse para intervir, incidentalmente, na ação possessória entre particulares, podendo deduzir qualquer matéria defensiva, inclusive, se for o caso, o domínio.",
    date: "2019-11-06",
    url: stjSumula(637),
    areas: ["agrario"],
    topic: "regularizacao-fundiaria",
  },
  {
    id: "stj-sumula-619",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 619",
    text: "A ocupação indevida de bem público configura mera detenção, de natureza precária, insuscetível de retenção ou indenização por acessões e benfeitorias.",
    date: "2018-10-24",
    url: stjSumula(619),
    areas: ["agrario"],
    topic: "regularizacao-fundiaria",
  },

  // Agronegócio
  {
    id: "stj-sumula-298",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 298",
    text: "O alongamento de dívida originada de crédito rural não constitui faculdade da instituição financeira, mas, direito do devedor nos termos da lei.",
    date: "2004-10-18",
    url: stjSumula(298),
    areas: ["agronegocio", "bancario"],
    topic: "renegociacao-dividas-rurais",
  },
  {
    id: "stj-sumula-93",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 93",
    text: "A legislação sobre cédulas de crédito rural, comercial e industrial admite o pacto de capitalização de juros.",
    date: "1993-10-27",
    url: stjSumula(93),
    areas: ["agronegocio", "bancario"],
    topic: "credito-e-cpr",
  },
  {
    id: "stj-tema-1145",
    court: "STJ",
    kind: "Tese",
    label: "Tema 1145 dos repetitivos",
    case: "REsp 1.905.573 e REsp 1.947.011",
    text: "Ao produtor rural que exerça sua atividade de forma empresarial há mais de dois anos é facultado requerer a recuperação judicial, desde que esteja inscrito na Junta Comercial no momento em que formalizar o pedido recuperacional, independentemente do tempo de seu registro.",
    facts:
      "O STJ decidiu se o produtor com mais de dois anos de atividade, mas registrado há menos tempo na Junta Comercial, pode pedir recuperação judicial.",
    date: "2022-06-22",
    url: stjTema(1145),
    areas: ["agronegocio"],
    topic: "recuperacao-produtor-rural",
  },

  // Bancário
  {
    id: "stj-sumula-297",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 297",
    text: "O Código de Defesa do Consumidor é aplicável às instituições financeiras.",
    date: "2004-05-12",
    url: stjSumula(297),
    areas: ["bancario", "consumidor"],
    topic: "contratos-bancarios",
  },
  {
    id: "stj-sumula-479",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 479",
    text: "As instituições financeiras respondem objetivamente pelos danos gerados por fortuito interno relativo a fraudes e delitos praticados por terceiros no âmbito de operações bancárias.",
    date: "2012-06-27",
    url: stjSumula(479),
    areas: ["bancario", "consumidor"],
    topic: "golpes-e-fraudes",
  },
  {
    id: "stj-sumula-382",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 382",
    text: "A estipulação de juros remuneratórios superiores a 12% ao ano, por si só, não indica abusividade.",
    date: "2009-05-27",
    url: stjSumula(382),
    areas: ["bancario"],
    topic: "contratos-bancarios",
  },
  {
    id: "stj-sumula-530",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 530",
    text: "Nos contratos bancários, na impossibilidade de comprovar a taxa de juros efetivamente contratada - por ausência de pactuação ou pela falta de juntada do instrumento aos autos -, aplica-se a taxa média de mercado, divulgada pelo Bacen, praticada nas operações da mesma espécie, salvo se a taxa cobrada for mais vantajosa para o devedor.",
    date: "2015-05-13",
    url: stjSumula(530),
    areas: ["bancario"],
    topic: "contratos-bancarios",
  },

  // Previdenciário
  {
    id: "stj-sumula-149",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 149",
    text: "A prova exclusivamente testemunhal não basta à comprovação da atividade rurícola, para efeito da obtenção de benefício previdenciário.",
    date: "1995-12-07",
    url: stjSumula(149),
    areas: ["previdenciario"],
    topic: "aposentadorias-e-revisoes",
  },
  {
    id: "stj-sumula-577",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 577",
    text: "É possível reconhecer o tempo de serviço rural anterior ao documento mais antigo apresentado, desde que amparado em convincente prova testemunhal colhida sob o contraditório.",
    date: "2016-06-22",
    url: stjSumula(577),
    areas: ["previdenciario"],
    topic: "aposentadorias-e-revisoes",
  },
  {
    id: "stj-sumula-340",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 340",
    text: "A lei aplicável à concessão de pensão previdenciária por morte é aquela vigente na data do óbito do segurado.",
    date: "2007-06-27",
    url: stjSumula(340),
    areas: ["previdenciario"],
    topic: "pensao-por-morte",
  },
  {
    id: "stj-tema-1370",
    court: "STJ",
    kind: "Tese",
    label: "Tema 1370 dos repetitivos",
    case: "REsp 2.205.049, REsp 2.178.138 e REsp 2.225.369",
    text: "1. A redação vigente do art. 103 da Lei 8.213/1991 é a conferida pela Lei n. 10.839/2004, que disciplina exclusivamente a decadência do direito de revisar o ato de concessão de benefício previdenciário; 2. O prazo decadencial para revisão do ato de concessão de benefício previdenciário é único, de 10 anos, contado do dia primeiro do mês seguinte ao do recebimento da primeira prestação, e não se suspende, não se interrompe, nem se renova pela formulação de pedido de revisão na via administrativa.",
    facts:
      "O STJ decidiu se o pedido administrativo de revisão abre um novo prazo de decadência. Acórdão publicado em 18/12/2026, ainda sem trânsito em julgado.",
    date: "2026-12-03",
    url: stjTema(1370),
    areas: ["previdenciario"],
    topic: "aposentadorias-e-revisoes",
  },
  {
    id: "stj-tema-1352",
    court: "STJ",
    kind: "Tese",
    label: "Tema 1352 dos repetitivos",
    case: "REsp 2.189.004, REsp 2.188.858, REsp 2.171.338 e REsp 2.188.859",
    text: 'A prorrogação do período de graça pelo prazo de 24 (vinte e quatro) meses, prevista no artigo 15, "caput", II e § 1º da Lei 8.213/1991, se incorpora ao patrimônio jurídico previdenciário do segurado do RGPS uma vez efetuado o pagamento de mais de 120 (cento e vinte) contribuições mensais sem interrupção que acarrete a perda da qualidade de segurado, admitindo-se sua utilização de forma permanente, sem limitação de reingressos no RGPS e independentemente de novo período contributivo.',
    facts:
      "Período de graça é o tempo em que a pessoa mantém a proteção do INSS sem contribuir. Acórdão publicado em 18/11/2026, ainda sem trânsito em julgado.",
    date: "2026-11-11",
    url: stjTema(1352),
    areas: ["previdenciario"],
    topic: "beneficios-e-bpc",
  },

  // Aéreo
  {
    id: "stf-tema-210",
    court: "STF",
    kind: "Tese",
    label: "Tema 210 da repercussão geral",
    case: "RE 636.331",
    text: "Nos termos do art. 178 da Constituição da República, as normas e os tratados internacionais limitadores da responsabilidade das transportadoras aéreas de passageiros, especialmente as Convenções de Varsóvia e Montreal, têm prevalência em relação ao Código de Defesa do Consumidor. O presente entendimento não se aplica às hipóteses de danos extrapatrimoniais.",
    facts:
      "Extravio de bagagem em voo internacional: a indenização por dano material, fixada acima do limite da Convenção de Varsóvia, foi reduzida ao patamar da legislação internacional. A parte final da tese foi incluída no julgamento do ARE 766.618 ED (30/11/2023).",
    date: "2017-05-25",
    url: stfInteiroTeor(14028416),
    areas: ["aereo", "consumidor"],
    topic: "bagagem-e-reembolso",
  },
  {
    id: "stf-tema-1240",
    court: "STF",
    kind: "Tese",
    label: "Tema 1240 da repercussão geral",
    case: "RE 1.394.401",
    text: "Não se aplicam as Convenções de Varsóvia e Montreal às hipóteses de danos extrapatrimoniais decorrentes de contrato de transporte aéreo internacional.",
    facts:
      "O STF manteve a decisão de origem: os limites das convenções, definidos no Tema 210, valem só para a indenização por danos materiais, e não para o dano moral em voo internacional.",
    date: "2022-12-15",
    url: stfInteiroTeor(765953143),
    areas: ["aereo", "consumidor"],
    topic: "atrasos-e-cancelamentos",
  },

  // Saúde
  {
    id: "stj-sumula-608",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 608",
    text: "Aplica-se o Código de Defesa do Consumidor aos contratos de plano de saúde, salvo os administrados por entidades de autogestão.",
    date: "2018-04-11",
    url: stjSumula(608),
    areas: ["saude", "consumidor"],
    topic: "planos-de-saude",
  },
  {
    id: "stj-sumula-302",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 302",
    text: "É abusiva a cláusula contratual de plano de saúde que limita no tempo a internação hospitalar do segurado.",
    date: "2004-10-18",
    url: stjSumula(302),
    areas: ["saude"],
    topic: "planos-de-saude",
  },
  {
    id: "stj-sumula-597",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 597",
    text: "A cláusula contratual de plano de saúde que prevê carência para utilização dos serviços de assistência médica nas situações de emergência ou de urgência é considerada abusiva se ultrapassado o prazo máximo de 24 horas contado da data da contratação.",
    date: "2017-11-08",
    url: stjSumula(597),
    areas: ["saude"],
    topic: "planos-de-saude",
  },
  {
    id: "stf-sv-61",
    court: "STF",
    kind: "Súmula vinculante",
    label: "Súmula Vinculante 61",
    text: "A concessão judicial de medicamento registrado na ANVISA, mas não incorporado às listas de dispensação do Sistema Único de Saúde, deve observar as teses firmadas no julgamento do Tema 6 da Repercussão Geral (RE 566.471).",
    url: stfSumula(9296),
    areas: ["saude"],
    topic: "sus-e-medicamentos",
  },

  // Consumidor
  {
    id: "stj-sumula-385",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 385",
    text: "Da anotação irregular em cadastro de proteção ao crédito, não cabe indenização por dano moral, quando preexistente legítima inscrição, ressalvado o direito ao cancelamento.",
    date: "2009-05-27",
    url: stjSumula(385),
    areas: ["consumidor"],
    topic: "cobranca-e-negativacao",
  },
  {
    id: "stj-sumula-359",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 359",
    text: "Cabe ao órgão mantenedor do Cadastro de Proteção ao Crédito a notificação do devedor antes de proceder à inscrição.",
    date: "2008-08-13",
    url: stjSumula(359),
    areas: ["consumidor"],
    topic: "cobranca-e-negativacao",
  },
  {
    id: "stj-sumula-548",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 548",
    text: "Incumbe ao credor a exclusão do registro da dívida em nome do devedor no cadastro de inadimplentes no prazo de cinco dias úteis, a partir do integral e efetivo pagamento do débito.",
    date: "2015-10-14",
    url: stjSumula(548),
    areas: ["consumidor"],
    topic: "cobranca-e-negativacao",
  },
  {
    id: "stj-sumula-404",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 404",
    text: "É dispensável o aviso de recebimento (AR) na carta de comunicação ao consumidor sobre a negativação de seu nome em bancos de dados e cadastros.",
    date: "2009-10-28",
    url: stjSumula(404),
    areas: ["consumidor"],
    topic: "cobranca-e-negativacao",
  },
  {
    id: "stj-sumula-532",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 532",
    text: "Constitui prática comercial abusiva o envio de cartão de crédito sem prévia e expressa solicitação do consumidor, configurando-se ato ilícito indenizável e sujeito à aplicação de multa administrativa.",
    date: "2015-06-03",
    url: stjSumula(532),
    areas: ["consumidor", "bancario"],
    topic: "produtos-e-servicos",
  },
  {
    id: "stj-tema-929",
    court: "STJ",
    kind: "Tese",
    label: "Tema 929 dos repetitivos",
    case: "REsp 1.963.770",
    text: "(i) A restituição em dobro do indébito (art. 42, parágrafo único, do CDC) independe da natureza do elemento volitivo do fornecedor que realizou a cobrança indevida, sendo cabível quando a referida cobrança consubstanciar conduta contrária à boa-fé objetiva. (i.a) A demonstração da omissão ou da recusa do fornecedor - como, por exemplo, em resposta a pedido informal e prévio do consumidor apontando a irregularidade da cobrança - será indício suficiente para embasar a pretensão de repetição em dobro. (i.b) Caberá ao fornecedor, na contestação ou na fase instrutória do processo, demonstrar que não atuou em contrariedade à boa-fé objetiva, isto é, que não agiu de forma desleal ou descuidada. (i.c) Se houver divergência jurisprudencial em relação ao objeto da cobrança indevida ou a cláusula contratual em que se baseie for posteriormente declarada nula, configurar-se-á hipótese de engano justificável, excludente apta a afastar a incidência da sanção civil de repetição em dobro do indébito.",
    facts:
      "A Corte Especial definiu quando a cobrança indevida gera devolução em dobro ao consumidor. Acórdão publicado em 03/11/2026, ainda sem trânsito em julgado.",
    date: "2026-09-15",
    url: stjTema(929),
    areas: ["consumidor", "bancario"],
    topic: "cobranca-e-negativacao",
  },
  // Temas só do blog: Direito Civil
  {
    id: "stj-sumula-37",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 37",
    text: "São cumuláveis as indenizações por dano material e dano moral oriundos do mesmo fato.",
    date: "1992-03-12",
    url: stjSumula(37),
    areas: ["civil"],
    topic: "responsabilidade-civil",
  },
  {
    id: "stj-sumula-54",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 54",
    text: "Os juros moratórios fluem a partir do evento danoso, em caso de responsabilidade extracontratual.",
    date: "1992-09-24",
    url: stjSumula(54),
    areas: ["civil"],
    topic: "responsabilidade-civil",
  },
  {
    id: "stj-sumula-362",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 362",
    text: "A correção monetária do valor da indenização do dano moral incide desde a data do arbitramento.",
    date: "2008-10-15",
    url: stjSumula(362),
    areas: ["civil"],
    topic: "responsabilidade-civil",
  },
  {
    id: "stj-sumula-387",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 387",
    text: "É lícita a cumulação das indenizações de dano estético e dano moral.",
    date: "2009-08-26",
    url: stjSumula(387),
    areas: ["civil"],
    topic: "responsabilidade-civil",
  },
  {
    id: "stj-sumula-227",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 227",
    text: "A pessoa jurídica pode sofrer dano moral.",
    date: "1999-09-08",
    url: stjSumula(227),
    areas: ["civil"],
    topic: "personalidade-e-sucessao",
  },
  {
    id: "stj-sumula-403",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 403",
    text: "Independe de prova do prejuízo a indenização pela publicação não autorizada de imagem de pessoa com fins econômicos ou comerciais.",
    date: "2009-10-28",
    url: stjSumula(403),
    areas: ["civil"],
    topic: "personalidade-e-sucessao",
  },
  {
    id: "stj-sumula-642",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 642",
    text: "O direito à indenização por danos morais transmite-se com o falecimento do titular, possuindo os herdeiros da vítima legitimidade ativa para ajuizar ou prosseguir a ação indenizatória.",
    date: "2020-12-02",
    url: stjSumula(642),
    areas: ["civil"],
    topic: "personalidade-e-sucessao",
  },
  // Temas só do blog: Direito do Trabalho
  {
    id: "stf-sv-22",
    court: "STF",
    kind: "Súmula vinculante",
    label: "Súmula Vinculante 22",
    text: "A Justiça do Trabalho é competente para processar e julgar as ações de indenização por danos morais e patrimoniais decorrentes de acidente de trabalho propostas por empregado contra empregador, inclusive aquelas que ainda não possuíam sentença de mérito em primeiro grau quando da promulgação da Emenda Constitucional nº 45/04.",
    url: stfSumula(1259),
    areas: ["trabalhista"],
    topic: "acidente-fgts-competencia",
  },
  {
    id: "stf-sv-40",
    court: "STF",
    kind: "Súmula vinculante",
    label: "Súmula Vinculante 40",
    text: "A contribuição confederativa de que trata o art. 8º, IV, da Constituição Federal, só é exigível dos filiados ao sindicato respectivo.",
    url: stfSumula(2204),
    areas: ["trabalhista"],
    topic: "negociacao-coletiva",
  },
  {
    id: "stf-adpf-324",
    court: "STF",
    kind: "Tese",
    label: "Tese da ADPF 324",
    case: "ADPF 324",
    text: "1. É lícita a terceirização de toda e qualquer atividade, meio ou fim, não se configurando relação de emprego entre a contratante e o empregado da contratada. 2. Na terceirização, compete à contratante: i) verificar a idoneidade e a capacidade econômica da terceirizada; e ii) responder subsidiariamente pelo descumprimento das normas trabalhistas, bem como por obrigações previdenciárias, na forma do art. 31 da Lei 8.212/1993.",
    facts:
      "O Plenário julgou procedente a ADPF para assentar a licitude da terceirização de atividade-fim ou meio, julgada em conjunto com o RE 958.252 (Tema 725). A maioria explicitou que a decisão não afeta automaticamente decisões transitadas em julgado.",
    date: "2018-08-30",
    url: stfInteiroTeor(750738975),
    areas: ["trabalhista"],
    topic: "terceirizacao-e-vinculo",
  },
  {
    id: "stf-tema-1046",
    court: "STF",
    kind: "Tese",
    label: "Tema 1046 da repercussão geral",
    case: "ARE 1.121.633",
    text: "São constitucionais os acordos e as convenções coletivos que, ao considerarem a adequação setorial negociada, pactuam limitações ou afastamentos de direitos trabalhistas, independentemente da explicitação especificada de vantagens compensatórias, desde que respeitados os direitos absolutamente indisponíveis.",
    date: "2022-06-02",
    url: stfInteiroTeor(767270315),
    areas: ["trabalhista"],
    topic: "negociacao-coletiva",
  },
  {
    id: "stj-tema-1334",
    court: "STJ",
    kind: "Tese",
    label: "Tema 1334 dos repetitivos",
    case: "REsp 2.126.604 e REsp 2.116.965",
    text: "O vale-transporte pago em pecúnia integra, via de regra, a base de cálculo do Fundo de Garantia do Tempo de Serviço (FGTS).",
    facts:
      "Trata do vale-transporte pago em dinheiro pela empresa. Trânsito em julgado do REsp 2.126.604 em 18/12/2026.",
    date: "2026-11-11",
    url: stjTema(1334),
    areas: ["trabalhista"],
    topic: "acidente-fgts-competencia",
  },
  {
    id: "stj-sumula-82",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 82",
    text: "Compete à Justiça Federal, excluídas as reclamações trabalhistas, processar e julgar os feitos relativos a movimentação do FGTS.",
    date: "1993-06-18",
    url: stjSumula(82),
    areas: ["trabalhista"],
    topic: "acidente-fgts-competencia",
  },
  {
    id: "stj-sumula-161",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 161",
    text: "É da competência da Justiça Estadual autorizar o levantamento dos valores relativos ao PIS / PASEP e FGTS, em decorrência do falecimento do titular da conta.",
    date: "1996-06-12",
    url: stjSumula(161),
    areas: ["trabalhista"],
    topic: "acidente-fgts-competencia",
  },
  {
    id: "stj-sumula-363",
    court: "STJ",
    kind: "Súmula",
    label: "Súmula 363",
    text: "Compete à Justiça estadual processar e julgar a ação de cobrança ajuizada por profissional liberal contra cliente.",
    date: "2008-10-15",
    url: stjSumula(363),
    areas: ["trabalhista", "civil"],
    topic: "acidente-fgts-competencia",
  },
];

/** O item atende ao filtro de tipo da biblioteca? Todo precedente é jurisprudência. */
export function precedentMatchesKind(p: Precedent, kind?: string): boolean {
  if (!kind || kind === "Jurisprudência") return true;
  if (kind === "Súmula") return p.kind !== "Tese";
  return kind === p.kind;
}

const INDEX = new Map(
  precedents.map((p) => [
    p.id,
    indexText(
      [
        p.court,
        p.kind,
        p.label,
        p.case ?? "",
        p.text,
        p.facts ?? "",
        ...p.areas.map((a) => getArea(a)?.name ?? ""),
      ].join(" "),
    ),
  ]),
);

type Filters = {
  words: string[];
  area?: string | undefined;
  topic?: string | undefined;
  kind?: string | undefined;
};

/**
 * Precedentes da biblioteca: filtra por área, subárea e tipo; com busca, só os que têm
 * todas as palavras. Vinculantes (súmula vinculante e teses) primeiro, depois súmulas.
 */
export function searchPrecedents({ words, area, topic, kind }: Filters): Precedent[] {
  const weight = (p: Precedent) => (p.kind === "Súmula vinculante" ? 0 : p.kind === "Tese" ? 1 : 2);
  return precedents
    .filter((p) => !area || p.areas.includes(area))
    .filter((p) => !topic || p.topic === topic)
    .filter((p) => precedentMatchesKind(p, kind))
    .filter((p) => !words.length || countMatches(INDEX.get(p.id) ?? "", words) === words.length)
    .sort((a, b) => weight(a) - weight(b));
}
