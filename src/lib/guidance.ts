import type { OfficialLink } from "@/lib/official-sources";

/**
 * Páginas de orientação (/orientacao): partem da situação que o visitante reconhece e explicam,
 * em linguagem simples, o que a lei prevê, os prazos e os documentos, até o pedido de atendimento.
 *
 * Regras de texto (Provimento 205/2021 da OAB e pedido do Dr. Domingos de 2026-12-27):
 * informar, sem prometer resultado, sem falar de honorários ou gratuidade, sem apelo de urgência.
 * Todo prazo ou regra precisa de fonte oficial em `sources` e da data em GUIDANCE_CHECKED_AT.
 */
export type Profile = "empresa" | "produtor" | "pessoa";

/** Perfis em que as situações são agrupadas (início, /orientacao e /blog), nesta ordem. */
export const PROFILES: { value: Profile; title: string; text: string }[] = [
  {
    value: "empresa",
    title: "Empresas e sócios",
    text: "Tributos, autuações e cobrança de dívida ativa.",
  },
  {
    value: "produtor",
    title: "Produtores rurais",
    text: "Crédito rural, dívidas e contratos agrários.",
  },
  {
    value: "pessoa",
    title: "Pessoas e famílias",
    text: "INSS, plano de saúde, banco, viagem e consumo.",
  },
];

export type Guidance = {
  slug: string;
  profile: Profile;
  /** Área de atuação (mesmo slug de practice-areas.json). */
  area: string;
  /** Situação nas palavras do visitante, usada nas listas. */
  situation: string;
  /** Título da página (h1). */
  title: string;
  /** Título para o Google (até cerca de 60 caracteres). */
  seoTitle: string;
  description: string;
  intro: string;
  /** Sinais de que a página trata do problema do visitante. */
  signs: string[];
  /** O que a lei e os tribunais preveem. */
  rules: { title: string; text: string }[];
  documents: string[];
  /** O que informar na mensagem do formulário para o escritório avaliar o pedido. */
  ask: string;
  /** Análises do blog que mostram, no topo, o link para esta página. */
  linkedFrom?: string[];
  /** Data de conferência própria, quando difere de GUIDANCE_CHECKED_AT. */
  checkedAt?: string;
  /** Análise da Biblioteca Jurídica que aprofunda o assunto. */
  article?: { slug: string; label: string };
  sources: OfficialLink[];
};

/** Última conferência das regras nas fontes (AAAA-MM-DD). Atualizar junto com o texto. */
export const GUIDANCE_CHECKED_AT = "2026-12-27";

const P = "https://www.planalto.gov.br/ccivil_03";
const sumula = (n: number): OfficialLink => ({
  label: `STJ · Súmula ${n}`,
  url: `https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=${n}`,
});

export const GUIDANCE: Guidance[] = [
  {
    slug: "auto-de-infracao-tributario",
    profile: "empresa",
    area: "tributario",
    situation: "Recebi uma autuação fiscal",
    title: "Auto de infração tributário: prazos e formas de defesa",
    seoTitle: "Auto de infração tributário: prazos e defesa | Fujii",
    description:
      "O que fazer ao receber um auto de infração: prazo de impugnação, recurso, documentos e etapas do processo administrativo fiscal federal.",
    intro:
      "O auto de infração formaliza a cobrança de um tributo ou de uma multa. Antes de pagar ou parcelar, o contribuinte pode conferir a cobrança e apresentar defesa administrativa.",
    signs: [
      "Chegou um auto de infração ou uma notificação de lançamento, em papel ou na caixa postal eletrônica do Fisco.",
      "A empresa ou o produtor recebeu um termo de início de fiscalização.",
      "A defesa apresentada foi negada em primeira instância.",
    ],
    rules: [
      {
        title: "Prazo para impugnar",
        text: "No processo administrativo federal, a impugnação deve ser apresentada em 20 dias úteis, contados da ciência da autuação. O prazo anterior, de 30 dias, foi alterado pela Lei Complementar 227/2026.",
      },
      {
        title: "Recurso",
        text: "Contra a decisão de primeira instância cabe recurso voluntário, também em 20 dias úteis. Os prazos processuais ficam suspensos entre 20 de dezembro e 20 de janeiro.",
      },
      {
        title: "Efeito da defesa",
        text: "A reclamação e o recurso administrativo apresentados no prazo suspendem a exigibilidade do crédito tributário (CTN, art. 151, III).",
      },
      {
        title: "Tributos estaduais e municipais",
        text: "Estados e municípios têm regras e prazos próprios. É preciso conferir a legislação indicada no próprio auto.",
      },
    ],
    documents: [
      "Auto de infração ou notificação, com todos os anexos",
      "Comprovante da data de ciência",
      "Declarações, livros e guias do período autuado",
      "Contratos e notas fiscais ligados à cobrança",
    ],
    ask: "Informe o tributo, o valor aproximado e a data em que recebeu a autuação.",
    article: {
      slug: "icms-st-difal-base-pis-cofins-temas-1125-1372",
      label: "ICMS-ST e ICMS-DIFAL fora da base do PIS/Cofins",
    },
    sources: [
      {
        label: "Processo administrativo fiscal (Decreto 70.235/1972)",
        url: `${P}/decreto/d70235cons.htm`,
      },
      { label: "Código Tributário Nacional (Lei 5.172/1966)", url: `${P}/leis/l5172compilado.htm` },
    ],
  },
  {
    slug: "restituicao-de-tributos-pagos-a-mais",
    profile: "empresa",
    area: "tributario",
    situation: "Minha empresa pode ter pago tributo a mais",
    title: "Tributo pago a mais: restituição e compensação",
    seoTitle: "Tributo pago a mais: restituição e prazo | Fujii",
    description:
      "Pagamento indevido de tributos: quem pode pedir restituição ou compensação, prazo de cinco anos, créditos reconhecidos na Justiça e documentos.",
    intro:
      "O Código Tributário Nacional permite recuperar o que foi pago indevidamente ou acima do devido. A existência do crédito depende do regime da empresa, do período e do que os documentos fiscais demonstram.",
    signs: [
      "A empresa nunca revisou a base de cálculo do PIS e da Cofins.",
      "Houve erro de cálculo, de alíquota ou de enquadramento.",
      "Uma decisão judicial reconheceu o crédito, mas ele ainda não foi aproveitado.",
    ],
    rules: [
      {
        title: "Direito à restituição",
        text: "O contribuinte pode pedir a devolução total ou parcial do tributo pago indevidamente ou em valor maior que o devido (CTN, art. 165).",
      },
      {
        title: "Prazo de cinco anos",
        text: "Em regra, o direito de pedir a restituição se extingue em cinco anos, contados do pagamento (CTN, art. 168). Os períodos mais antigos deixam de ser recuperáveis com o passar do tempo.",
      },
      {
        title: "Crédito discutido na Justiça",
        text: "A compensação de tributo contestado judicialmente só é possível depois do trânsito em julgado (CTN, art. 170-A). A Lei Complementar 236/2026 fixou também em cinco anos o prazo para habilitar esse crédito na administração tributária.",
      },
      {
        title: "Cada tese tem o seu alcance",
        text: "No Tema 69, o STF excluiu o ICMS da base do PIS e da Cofins e limitou os efeitos no tempo. Em 21/10/2026, no Tema 118, decidiu que o ISS também não integra essa base. A conclusão de um tema não se estende automaticamente a outros tributos.",
      },
    ],
    documents: [
      "Declarações fiscais e guias pagas nos últimos cinco anos",
      "Notas fiscais e escrituração do período",
      "Contrato social e regime de tributação de cada ano",
      "Decisão judicial e certidão de trânsito em julgado, se houver",
    ],
    ask: "Informe a atividade da empresa, o regime de tributação (Simples, lucro presumido ou lucro real) e o tributo em dúvida.",
    linkedFrom: [
      "exclusao-icms-base-pis-cofins-tema-69",
      "icms-st-difal-base-pis-cofins-temas-1125-1372",
    ],
    checkedAt: "2026-12-30",
    article: {
      slug: "exclusao-icms-base-pis-cofins-tema-69",
      label: "A exclusão do ICMS da base do PIS/Cofins: Tema 69",
    },
    sources: [
      { label: "Código Tributário Nacional (Lei 5.172/1966)", url: `${P}/leis/l5172compilado.htm` },
      {
        label: "STF · Modulação do Tema 69",
        url: "https://redir.stf.jus.br/paginadorpub/paginador.jsp?docID=769302023&docTP=TP",
      },
      {
        label: "STF · Notícia: ISS não integra a base do PIS/Cofins",
        url: "https://noticias.stf.jus.br/postsnoticias/stf-decide-que-iss-nao-integra-base-de-calculo-do-pis-e-da-cofins/",
      },
    ],
  },
  {
    slug: "execucao-fiscal-e-bloqueio-de-valores",
    profile: "empresa",
    area: "execucoes-fiscais",
    situation: "Fui citado em execução fiscal ou tive valores bloqueados",
    title: "Execução fiscal e bloqueio de valores: prazos e defesas",
    seoTitle: "Execução fiscal e bloqueio de conta: defesas | Fujii",
    description:
      "Citação em execução fiscal, penhora e bloqueio de conta: prazos para pagar, garantir, embargar e pedir a liberação de valores impenhoráveis.",
    intro:
      "A execução fiscal é a cobrança judicial da dívida ativa da União, dos estados e dos municípios. Cada etapa tem prazo e forma de defesa próprios.",
    signs: [
      "Chegou uma citação para pagar dívida ativa.",
      "Valores em conta foram bloqueados por ordem judicial.",
      "A cobrança da empresa foi dirigida ao sócio ou administrador.",
    ],
    rules: [
      {
        title: "Depois da citação",
        text: "A Lei de Execução Fiscal prevê 5 dias para pagar a dívida ou garantir a execução, por depósito, fiança bancária, seguro garantia ou indicação de bens.",
      },
      {
        title: "Embargos",
        text: "Garantida a execução, a defesa por embargos tem prazo de 30 dias, contado conforme a forma da garantia.",
      },
      {
        title: "Defesa sem garantia",
        text: "A exceção de pré-executividade é admitida para matérias que o juiz pode conhecer de ofício e que não dependem de produção de provas (Súmula 393 do STJ).",
      },
      {
        title: "Valores bloqueados",
        text: "O executado tem 5 dias para comprovar que a quantia é impenhorável (CPC, art. 854, § 3º). A lei protege, com exceções, salários e aposentadorias e a poupança de até 40 salários mínimos. No Tema 1285, o STJ definiu quando essa proteção alcança outras aplicações.",
      },
    ],
    documents: [
      "Citação ou intimação recebida e número do processo",
      "Certidão de dívida ativa, se houver",
      "Extratos da conta bloqueada e comprovantes da origem dos valores",
      "Comprovantes de pagamento ou parcelamento",
      "Contrato social e alterações, quando a cobrança envolver sócio",
    ],
    ask: "Informe quem cobra (União, estado ou município), a data da citação ou do bloqueio e, se tiver, o número do processo.",
    linkedFrom: ["execucao-fiscal-devedor-falecido-espolio-tema-1393"],
    article: {
      slug: "redirecionamento-execucao-fiscal-socio-tema-981",
      label: "Execução fiscal contra o sócio: quando o redirecionamento é possível",
    },
    sources: [
      { label: "Lei de Execução Fiscal (Lei 6.830/1980)", url: `${P}/leis/l6830.htm` },
      {
        label: "Código de Processo Civil (Lei 13.105/2015)",
        url: `${P}/_ato2015-2018/2015/lei/l13105.htm`,
      },
      sumula(393),
    ],
  },
  {
    slug: "socio-cobrado-por-divida-da-empresa",
    profile: "empresa",
    area: "execucoes-fiscais",
    situation: "Sou sócio e fui cobrado por dívida da empresa",
    title: "Sócio cobrado por dívida tributária da empresa",
    seoTitle: "Sócio cobrado por dívida da empresa: defesa | Fujii",
    description:
      "Quando a execução fiscal pode alcançar o sócio ou administrador, o que muda para quem saiu da empresa e quais defesas e documentos considerar.",
    intro:
      "A dívida tributária da empresa é, em regra, cobrada da própria empresa. O sócio ou administrador só responde nas hipóteses previstas em lei, e as datas de entrada e saída da administração são decisivas.",
    signs: [
      "O sócio recebeu citação em execução fiscal da empresa.",
      "Houve bloqueio em conta pessoal por dívida da pessoa jurídica.",
      "A empresa parou de funcionar ou mudou de endereço sem comunicar os órgãos competentes.",
      "A cobrança é de período em que a pessoa já havia saído da sociedade.",
    ],
    rules: [
      {
        title: "Não pagar não basta",
        text: "O simples atraso do tributo pela empresa não torna o sócio-gerente responsável (Súmula 430 do STJ). É preciso ato com excesso de poderes ou infração de lei, contrato social ou estatuto (CTN, art. 135, III).",
      },
      {
        title: "Encerramento irregular",
        text: "A empresa que deixa de funcionar no domicílio fiscal sem comunicar os órgãos competentes é presumida dissolvida irregularmente, o que permite dirigir a cobrança ao sócio-gerente (Súmula 435 do STJ).",
      },
      {
        title: "Quem administrava na dissolução",
        text: "Nesse caso, a cobrança pode alcançar quem tinha poderes de administração na data da dissolução irregular, mesmo que não administrasse a empresa quando o tributo surgiu (STJ, Tema 981).",
      },
      {
        title: "Quem saiu regularmente",
        text: "Quem se retirou de forma regular, sem praticar atos ilícitos e sem dar causa à dissolução irregular posterior, não pode ser incluído na cobrança por esse fundamento (STJ, Tema 962).",
      },
    ],
    documents: [
      "Citação ou intimação e número do processo",
      "Contrato social e todas as alterações, com as datas de entrada e saída",
      "Comprovantes de baixa ou de mudança de endereço da empresa",
      "Certidão de dívida ativa e certidão do oficial de justiça",
    ],
    ask: "Informe a data da citação, se ainda é sócio ou administrador, a data de saída, se for o caso, e o número do processo.",
    linkedFrom: ["redirecionamento-execucao-fiscal-socio-tema-981"],
    checkedAt: "2026-12-29",
    article: {
      slug: "redirecionamento-execucao-fiscal-socio-tema-981",
      label: "Execução fiscal contra o sócio: quando o redirecionamento é possível",
    },
    sources: [
      { label: "Código Tributário Nacional (Lei 5.172/1966)", url: `${P}/leis/l5172compilado.htm` },
      sumula(430),
      sumula(435),
      {
        label: "STJ · Tema 981",
        url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&cod_tema_inicial=981&cod_tema_final=981",
      },
      {
        label: "STJ · Tema 962",
        url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&cod_tema_inicial=962&cod_tema_final=962",
      },
    ],
  },
  {
    slug: "arrendamento-rural-renovacao-e-retomada",
    profile: "produtor",
    area: "agrario",
    situation: "Tenho dúvidas sobre um contrato de arrendamento rural",
    title: "Arrendamento rural: renovação, retomada e preferência",
    seoTitle: "Arrendamento rural: renovação e preferência | Fujii",
    description:
      "Fim do contrato de arrendamento rural: notificação com seis meses, renovação automática, retomada pelo proprietário e preferência na compra.",
    intro:
      "O arrendamento rural tem regras próprias no Estatuto da Terra, que valem para proprietário e arrendatário e limitam o que o contrato pode dispor.",
    signs: [
      "O contrato está perto do fim e não há acordo sobre a renovação.",
      "O proprietário pediu a área de volta ou recebeu proposta de terceiro.",
      "O imóvel arrendado foi colocado à venda.",
    ],
    rules: [
      {
        title: "Notificação com seis meses",
        text: "Para renovar com terceiro ou retomar a área, o proprietário deve notificar o arrendatário até seis meses antes do fim do contrato.",
      },
      {
        title: "Renovação automática",
        text: "Sem a notificação, o contrato se renova automaticamente, salvo se o arrendatário desistir no prazo legal. Em igualdade de condições, o arrendatário tem preferência na renovação.",
      },
      {
        title: "Venda do imóvel",
        text: "O arrendatário deve ser avisado da venda e tem 30 dias para exercer a preferência na compra, em igualdade de condições. A venda não interrompe o contrato em vigor.",
      },
      {
        title: "Colheita",
        text: "O prazo do arrendamento termina depois de concluída a colheita, inclusive quando ela atrasa por motivo de força maior.",
      },
    ],
    documents: [
      "Contrato de arrendamento e aditivos",
      "Notificações enviadas e recebidas, com data",
      "Matrícula do imóvel e CCIR",
      "Comprovantes de pagamento e registro de benfeitorias",
    ],
    ask: "Informe se é proprietário ou arrendatário, o município do imóvel e a data do fim do contrato.",
    article: {
      slug: "funcao-social-propriedade-rural-desapropriacao",
      label: "Função social da propriedade rural",
    },
    sources: [
      { label: "Estatuto da Terra (Lei 4.504/1964)", url: `${P}/leis/l4504.htm` },
      {
        label: "Regulamento dos contratos agrários (Decreto 59.566/1966)",
        url: `${P}/decreto/antigos/d59566.htm`,
      },
    ],
  },
  {
    slug: "prorrogacao-de-divida-rural",
    profile: "produtor",
    area: "agronegocio",
    situation: "Não consigo pagar o crédito rural no vencimento",
    title: "Dívida de crédito rural: pedido de prorrogação",
    seoTitle: "Prorrogação de dívida rural: regras e provas | Fujii",
    description:
      "Quebra de safra ou dificuldade de comercialização: quando pedir a prorrogação do crédito rural, o que mudou em 2026 e quais provas reunir.",
    intro:
      "Quando a safra se frustra ou a produção não é vendida como previsto, o produtor pode pedir a prorrogação da dívida. O resultado depende do contrato, da norma aplicável e das provas.",
    signs: [
      "Seca, excesso de chuva ou praga reduziu a produção.",
      "A venda da safra não cobriu o financiamento.",
      "O banco recusou a prorrogação ou ofereceu trocar a dívida por outra linha de crédito.",
    ],
    rules: [
      {
        title: "Manual de Crédito Rural",
        text: "O Manual do Banco Central trata da prorrogação quando o produtor comprova dificuldade temporária para pagar, por exemplo por frustração de safra ou dificuldade de comercialização.",
      },
      {
        title: "O que mudou em 2026",
        text: "Desde 1º de julho de 2026, com a Resolução CMN 5.314/2026, o Manual prevê que a instituição financeira prorroga por sua conveniência e decisão, mediante solicitação do produtor.",
      },
      {
        title: "Entendimento do STJ",
        text: "A Súmula 298 do STJ, ainda vigente, afirma que o alongamento da dívida rural, nos termos da lei, é direito do devedor. A relação entre a súmula e a nova regra ainda é discutida.",
      },
      {
        title: "Pedido por escrito",
        text: "O pedido formal ao banco, com as provas e antes do vencimento, documenta a situação e é a base de qualquer medida posterior.",
      },
    ],
    documents: [
      "Cédulas, contratos e aditivos",
      "Laudo técnico da perda e registros da safra",
      "Notas de venda, contratos de entrega e fluxo de caixa",
      "Pedido feito ao banco e resposta recebida",
    ],
    ask: "Informe a cultura ou atividade, o banco, a data de vencimento e se já houve pedido de prorrogação.",
    linkedFrom: [
      "alongamento-divida-rural-capitalizacao-sumulas-298-93",
      "composicao-dividas-rurais-lei-15577-2026",
    ],
    article: {
      slug: "alongamento-divida-rural-capitalizacao-sumulas-298-93",
      label: "Dívida de crédito rural: Súmulas 298 e 93 do STJ",
    },
    sources: [
      { label: "Manual de Crédito Rural (Banco Central)", url: "https://www3.bcb.gov.br/mcr" },
      sumula(298),
    ],
  },
  {
    slug: "recuperacao-judicial-do-produtor-rural",
    profile: "produtor",
    area: "agronegocio",
    situation: "As dívidas da atividade rural ficaram maiores que a receita",
    title: "Recuperação judicial do produtor rural: requisitos e limites",
    seoTitle: "Recuperação judicial do produtor rural | Fujii",
    description:
      "Quem pode pedir recuperação judicial no campo, como comprovar dois anos de atividade, quais dívidas entram e quais ficam fora do processo.",
    intro:
      "A recuperação judicial permite negociar as dívidas em conjunto, com supervisão da Justiça. É uma medida complexa, que não serve a todos os casos e deve ser comparada com a renegociação direta.",
    signs: [
      "Há várias dívidas vencidas ou a vencer com bancos, fornecedores e tradings.",
      "A renegociação individual não resolve o conjunto das dívidas.",
      "Existem execuções ou pedidos de busca e apreensão de bens da atividade.",
    ],
    rules: [
      {
        title: "Dois anos de atividade",
        text: "O produtor deve comprovar mais de dois anos de atividade rural. A pessoa física pode usar os documentos fiscais e contábeis previstos na lei, como o livro caixa do produtor e a declaração de Imposto de Renda (Lei 11.101/2005, art. 48).",
      },
      {
        title: "Registro na Junta Comercial",
        text: "O produtor precisa estar inscrito na Junta Comercial quando fizer o pedido, mas não importa há quanto tempo (STJ, Tema 1145).",
      },
      {
        title: "Suspensão das cobranças",
        text: "O deferimento do processamento suspende as execuções das dívidas sujeitas ao processo por 180 dias, prorrogáveis uma única vez, em caráter excepcional (art. 6º, § 4º).",
      },
      {
        title: "Dívidas que ficam fora",
        text: "Só entram dívidas ligadas à atividade rural e registradas nos documentos exigidos. Ficam fora, entre outras, as garantidas por alienação fiduciária e as contraídas nos três anos anteriores para comprar terras. O crédito rural oficial tem regra própria (art. 49).",
      },
    ],
    documents: [
      "Relação de credores, contratos, cédulas e garantias",
      "Livro caixa do produtor e declarações de Imposto de Renda",
      "Inscrição na Junta Comercial, se houver",
      "Matrículas dos imóveis e relação de máquinas e rebanho",
      "Citações e notificações de cobrança",
    ],
    ask: "Informe a atividade, o município, o valor aproximado das dívidas, os principais credores e se já existem execuções.",
    linkedFrom: ["recuperacao-judicial-produtor-rural-tema-1145"],
    checkedAt: "2026-12-29",
    article: {
      slug: "recuperacao-judicial-produtor-rural-tema-1145",
      label: "Recuperação judicial do produtor rural: o Tema 1.145 do STJ",
    },
    sources: [
      {
        label: "Lei de Recuperação e Falência (Lei 11.101/2005)",
        url: `${P}/_ato2004-2006/2005/lei/l11101.htm`,
      },
      {
        label: "STJ · Tema 1145",
        url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&cod_tema_inicial=1145&cod_tema_final=1145",
      },
    ],
  },
  {
    slug: "golpe-do-pix-e-fraude-bancaria",
    profile: "pessoa",
    area: "bancario",
    situation: "Fui vítima de golpe ou fraude em conta bancária",
    title: "Golpe do Pix e fraude bancária: contestação e responsabilidade",
    seoTitle: "Golpe do Pix e fraude bancária: o que fazer | Fujii",
    description:
      "Como contestar um Pix feito em golpe, o prazo do Mecanismo Especial de Devolução e quando o banco pode responder pelo prejuízo.",
    intro:
      "Depois de uma fraude, o primeiro passo é a contestação no próprio banco. A responsabilidade da instituição depende de como o golpe ocorreu e do que as provas mostram.",
    signs: [
      "Um Pix foi feito por engano provocado por golpista ou sem autorização.",
      "Apareceram empréstimos ou compras que o cliente não reconhece.",
      "O banco negou a contestação.",
    ],
    rules: [
      {
        title: "Mecanismo Especial de Devolução",
        text: "Em caso de fraude, a vítima pode pedir a devolução do Pix ao próprio banco em até 80 dias da transação. A devolução depende da análise e de haver saldo nas contas que receberam o valor.",
      },
      {
        title: "Responsabilidade do banco",
        text: "Pela Súmula 479 do STJ, os bancos respondem pelos danos causados por fraudes de terceiros ligadas ao risco da própria atividade, o chamado fortuito interno.",
      },
      {
        title: "Limites",
        text: "A responsabilidade não é automática. São examinados a falha de segurança, o perfil das operações e a conduta do cliente.",
      },
    ],
    documents: [
      "Extratos e comprovantes das operações contestadas",
      "Protocolo da contestação e resposta do banco",
      "Boletim de ocorrência",
      "Mensagens, números e telas do contato com o golpista",
    ],
    ask: "Informe a data, o valor, o banco e se a contestação já foi feita. Não envie senhas nem dados do cartão.",
    linkedFrom: ["golpes-fraudes-bancarias-sumula-479"],
    article: {
      slug: "golpes-fraudes-bancarias-sumula-479",
      label: "Golpes e fraudes bancárias: quando o banco responde",
    },
    sources: [
      {
        label: "Banco Central · Guia do Mecanismo Especial de Devolução (PDF)",
        url: "https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Guia_MED.pdf",
      },
      sumula(479),
      {
        label: "Código de Defesa do Consumidor (Lei 8.078/1990)",
        url: `${P}/leis/l8078compilado.htm`,
      },
    ],
  },
  {
    slug: "beneficio-do-inss-negado",
    profile: "pessoa",
    area: "previdenciario",
    situation: "O INSS negou o meu benefício",
    title: "Benefício do INSS negado: recurso, novo pedido ou ação",
    seoTitle: "Benefício do INSS negado: recurso e prazos | Fujii",
    description:
      "INSS negou a aposentadoria, o auxílio ou o BPC: prazo de 30 dias para recorrer, novo requerimento, ação judicial e documentos necessários.",
    intro:
      "A negativa do INSS não encerra a questão. O caminho adequado depende do motivo indicado na decisão e dos documentos que faltaram ou não foram considerados.",
    signs: [
      "O pedido de aposentadoria, auxílio, pensão ou BPC foi indeferido.",
      "O benefício foi cessado ou suspenso.",
      "Períodos de trabalho ou contribuições não aparecem no CNIS.",
    ],
    rules: [
      {
        title: "Recurso administrativo",
        text: "O recurso ordinário deve ser apresentado em 30 dias, contados da ciência da decisão, pelo Meu INSS, pelo telefone 135 ou presencialmente.",
      },
      {
        title: "Novo pedido ou ação judicial",
        text: "Também é possível fazer novo requerimento com a documentação corrigida ou discutir a negativa na Justiça. Em regra, a ação exige pedido prévio ao INSS (STF, Tema 350).",
      },
      {
        title: "Tempo desde a negativa",
        text: "Na ADI 6.096, o STF afastou o prazo de decadência para rever a negativa, o cancelamento ou a cessação de benefício. A demora, porém, pode reduzir os valores atrasados.",
      },
    ],
    documents: [
      "Decisão do INSS com o motivo da negativa",
      "Extrato do CNIS e carteiras de trabalho",
      "Laudos, exames e receitas, em caso de incapacidade",
      "Provas de atividade rural ou especial, se for o caso",
    ],
    ask: "Informe o benefício pedido, a data da decisão e o motivo indicado pelo INSS.",
    linkedFrom: [
      "aposentadoria-rural-prova-sumulas-149-577",
      "revisao-beneficio-inss-prazo-dez-anos-tema-1370",
    ],
    article: {
      slug: "aposentadoria-rural-prova-sumulas-149-577",
      label: "Aposentadoria do trabalhador rural: como provar o tempo de campo",
    },
    sources: [
      {
        label: "Gov.br · Recurso ordinário ao CRPS",
        url: "https://www.gov.br/pt-br/servicos/apresentar-recurso-ordinario-inicial",
      },
      { label: "Lei de Benefícios (Lei 8.213/1991)", url: `${P}/leis/l8213cons.htm` },
      {
        label: "STF · ADI 6.096 (acórdão)",
        url: "https://legis.senado.leg.br/norma/32906445/publicacao/34644862",
      },
    ],
  },
  {
    slug: "voo-atrasado-ou-cancelado",
    profile: "pessoa",
    area: "aereo",
    situation: "Meu voo atrasou, foi cancelado ou a bagagem não chegou",
    title: "Voo atrasado ou cancelado: assistência e reparação",
    seoTitle: "Voo atrasado ou cancelado: direitos | Fujii",
    description:
      "Alimentação, hospedagem, reacomodação e reembolso em voo atrasado ou cancelado, com as regras da ANAC de 2026 e a posição atual do STF.",
    intro:
      "A assistência no aeroporto e a indenização são coisas distintas. A primeira segue as regras da ANAC; a segunda depende da causa do problema e do prejuízo comprovado.",
    signs: [
      "A espera no aeroporto passou de duas horas.",
      "O voo foi cancelado ou a conexão foi perdida.",
      "O passageiro pagou hotel, refeição ou transporte por conta própria.",
      "A bagagem foi extraviada ou danificada.",
    ],
    rules: [
      {
        title: "Assistência material",
        text: "A companhia deve oferecer alimentação a partir de 2 horas de espera e, a partir de 4 horas, hospedagem e transporte quando houver pernoite.",
      },
      {
        title: "Despesas do passageiro",
        text: "Desde outubro de 2026, nas situações excepcionais em que a companhia não consegue prestar a assistência, as despesas necessárias, razoáveis e comprovadas devem ser reembolsadas em até 7 dias (Resolução ANAC 813/2026).",
      },
      {
        title: "Alternativas de viagem",
        text: "Em cancelamento, atraso superior a 4 horas ou perda de conexão por causa da companhia, o passageiro escolhe entre reacomodação, reembolso ou transporte por outra modalidade.",
      },
      {
        title: "Indenização",
        text: "Não é automática. No Tema 1417, o STF suspendeu os processos sobre atrasos e cancelamentos por caso fortuito externo ou força maior, como o mau tempo. Ações por falha da própria companhia seguem em andamento.",
      },
    ],
    documents: [
      "Bilhete, cartão de embarque e comprovante da compra",
      "Avisos da companhia e protocolos de atendimento",
      "Recibos de hotel, alimentação e transporte",
      "Relatório de irregularidade de bagagem",
    ],
    ask: "Informe a companhia, a data do voo, o trecho e o que aconteceu.",
    linkedFrom: [
      "voo-atrasado-cancelado-resolucao-anac-813-2026",
      "voo-internacional-dano-moral-temas-210-1240-stf",
    ],
    article: {
      slug: "voo-atrasado-cancelado-resolucao-anac-813-2026",
      label: "Voo atrasado ou cancelado: o que mudou nas regras da ANAC",
    },
    sources: [
      {
        label: "ANAC · Resolução 400/2016",
        url: "https://www.anac.gov.br/assuntos/legislacao/legislacao-1/resolucoes/resolucoes-2016/resolucao-no-400-13-12-2016",
      },
      {
        label: "STF · Tema 1417",
        url: "https://portal.stf.jus.br/jurisprudenciaRepercussao/verAndamentoProcesso.asp?incidente=7313323&numeroProcesso=1560244&classeProcesso=ARE&numeroTema=1417",
      },
    ],
  },
  {
    slug: "plano-de-saude-negou-cobertura",
    profile: "pessoa",
    area: "saude",
    situation: "O plano de saúde negou um tratamento",
    title: "Plano de saúde negou cobertura: negativa, reanálise e critérios",
    seoTitle: "Plano de saúde negou cobertura: o que fazer | Fujii",
    description:
      "Negativa de plano de saúde: prazos de resposta da ANS, negativa por escrito, ouvidoria e critérios do STF para tratamento fora do rol.",
    intro:
      "A negativa precisa ser justificada, e o motivo define os próximos passos. A discussão muda conforme o tratamento esteja ou não no rol da ANS.",
    signs: [
      "A operadora negou exame, cirurgia, internação ou medicamento.",
      "A resposta demora ou é vaga, sem explicação.",
      "O tratamento indicado não está no rol da ANS.",
    ],
    rules: [
      {
        title: "Resposta e justificativa",
        text: "Pelas regras da ANS, a resposta é imediata em urgência e emergência, em até 10 dias úteis para alta complexidade e internação eletiva e em até 5 dias úteis nos demais casos. A negativa deve vir por escrito, com o motivo.",
      },
      {
        title: "Ouvidoria",
        text: "O beneficiário pode pedir a reanálise à ouvidoria da operadora, que tem até 7 dias úteis para responder, e registrar reclamação na ANS.",
      },
      {
        title: "Tratamento fora do rol",
        text: "Na ADI 7.265, o STF admitiu a cobertura quando presentes, em conjunto, cinco requisitos: prescrição do médico ou dentista assistente; ausência de negativa expressa da ANS ou de pedido de inclusão pendente; falta de alternativa adequada no rol; eficácia e segurança comprovadas; e registro na Anvisa.",
      },
    ],
    documents: [
      "Negativa por escrito e protocolos",
      "Prescrição e relatório médico detalhado",
      "Exames e histórico do tratamento",
      "Contrato do plano, carteirinha e comprovantes de pagamento",
    ],
    ask: "Informe a operadora, o tipo de procedimento negado e a data da negativa. Laudos e exames podem ser enviados depois.",
    linkedFrom: [
      "rol-ans-cobertura-fora-do-rol-adi-7265",
      "plano-saude-carencia-urgencia-internacao-sumulas-597-302",
    ],
    article: {
      slug: "rol-ans-cobertura-fora-do-rol-adi-7265",
      label: "Rol da ANS e cobertura fora da lista: os critérios do STF",
    },
    sources: [
      {
        label: "ANS · Cartilha de relacionamento com o consumidor",
        url: "https://www.gov.br/ans/pt-br/arquivos/assuntos/consumidor/caminho-do-consumidor/Cartilha_Relacionamento_com_o_Consumidor.pdf",
      },
      { label: "Lei dos Planos de Saúde (Lei 9.656/1998)", url: `${P}/leis/l9656.htm` },
    ],
  },
  {
    slug: "nome-negativado-indevidamente",
    profile: "pessoa",
    area: "consumidor",
    situation: "Meu nome foi negativado sem motivo",
    title: "Negativação indevida: correção do cadastro e reparação",
    seoTitle: "Nome negativado indevidamente: o que fazer | Fujii",
    description:
      "Nome incluído em cadastro de inadimplentes por engano: aviso prévio, prazo para exclusão, limites do dano moral e provas necessárias.",
    intro:
      "O consumidor tem direito a informações corretas nos cadastros de crédito. A existência de dano moral depende da irregularidade e do histórico de anotações.",
    signs: [
      "Há registro de dívida que o consumidor não reconhece.",
      "A dívida foi paga, mas o registro continua.",
      "A anotação foi feita sem aviso anterior.",
    ],
    rules: [
      {
        title: "Aviso prévio",
        text: "O órgão que mantém o cadastro deve notificar o devedor antes da inscrição (Súmula 359 do STJ).",
      },
      {
        title: "Dívida paga",
        text: "Depois do pagamento integral, o credor tem 5 dias úteis para retirar o registro (Súmula 548 do STJ).",
      },
      {
        title: "Tempo máximo",
        text: "Informações negativas não podem se referir a período superior a 5 anos (CDC, art. 43, § 1º).",
      },
      {
        title: "Dano moral",
        text: "Se já havia outra inscrição legítima, não cabe indenização por dano moral pela anotação irregular, mas o cancelamento continua devido (Súmula 385 do STJ).",
      },
    ],
    documents: [
      "Consulta atual aos cadastros de crédito",
      "Comprovante de pagamento ou de contestação da dívida",
      "Contrato ou cobrança recebida",
      "Protocolos de reclamação à empresa",
    ],
    ask: "Informe a empresa que fez a anotação, a data e se a dívida foi paga ou não é reconhecida.",
    linkedFrom: ["negativacao-indevida-dano-moral-sumulas-359-385"],
    article: {
      slug: "negativacao-indevida-dano-moral-sumulas-359-385",
      label: "Negativação indevida e dano moral: Súmulas 359 e 385",
    },
    sources: [
      {
        label: "Código de Defesa do Consumidor (Lei 8.078/1990)",
        url: `${P}/leis/l8078compilado.htm`,
      },
      sumula(359),
      sumula(385),
      sumula(548),
    ],
  },
];

export const guidanceForProfile = (profile: Profile) =>
  GUIDANCE.filter((g) => g.profile === profile);
export const guidanceForArticle = (articleSlug: string) =>
  GUIDANCE.find((g) => g.linkedFrom?.includes(articleSlug));
export const getGuidance = (slug: string) => GUIDANCE.find((g) => g.slug === slug);
export const guidanceForArea = (area: string) => GUIDANCE.filter((g) => g.area === area);
