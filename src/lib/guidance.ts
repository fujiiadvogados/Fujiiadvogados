import type { OfficialLink } from "@/lib/official-sources";

/**
 * Páginas de orientação (/orientacao): partem da situação que o visitante reconhece e explicam,
 * em linguagem simples, o que a lei prevê, os prazos e os documentos, até o pedido de atendimento.
 *
 * Regras de texto (Provimento 205/2021 da OAB e pedido do Dr. Domingos de 2026-12-27):
 * informar, sem prometer resultado, sem falar de honorários ou gratuidade, sem apelo de urgência.
 * Todo prazo ou regra precisa de fonte oficial em `sources` e da data em GUIDANCE_CHECKED_AT.
 */
export type Guidance = {
  slug: string;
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
    slug: "execucao-fiscal-e-bloqueio-de-valores",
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
    slug: "arrendamento-rural-renovacao-e-retomada",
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
    slug: "golpe-do-pix-e-fraude-bancaria",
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

export const getGuidance = (slug: string) => GUIDANCE.find((g) => g.slug === slug);
export const guidanceForArea = (area: string) => GUIDANCE.filter((g) => g.area === area);
