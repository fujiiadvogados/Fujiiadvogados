export type Area = { slug: string; name: string; short: string; description: string };

/** Áreas definitivas do blog e do site (decisão do Dr. Domingos em 2026-12-23), nesta ordem. */
export const areas: Area[] = [
  {
    slug: "tributario",
    name: "Direito Tributário e Processo Tributário",
    short: "Tributário",
    description:
      "Tributos, planejamento, autuações, processo administrativo fiscal e recuperação de créditos.",
  },
  {
    slug: "execucoes-fiscais",
    name: "Execuções Fiscais",
    short: "Execuções Fiscais",
    description:
      "Dívida ativa, embargos, exceção de pré-executividade, penhoras e redirecionamento.",
  },
  {
    slug: "agrario",
    name: "Direito Agrário",
    short: "Agrário",
    description:
      "Propriedade rural, função social, regularização fundiária, arrendamento e parceria.",
  },
  {
    slug: "agronegocio",
    name: "Direito do Agronegócio",
    short: "Agronegócio",
    description:
      "CPR, crédito rural, contratos do agro, recuperação judicial do produtor e cadeias produtivas.",
  },
  {
    slug: "bancario",
    name: "Direito Bancário",
    short: "Bancário",
    description:
      "Contratos bancários, juros, consignados, cartão de crédito, superendividamento e fraudes.",
  },
  {
    slug: "previdenciario",
    name: "Direito Previdenciário",
    short: "Previdência",
    description: "Aposentadorias, benefícios por incapacidade, BPC/LOAS e revisões.",
  },
  {
    slug: "aereo",
    name: "Direito Aéreo",
    short: "Aéreo",
    description: "Atrasos e cancelamentos de voos, overbooking, bagagens e reembolsos.",
  },
  {
    slug: "saude",
    name: "Direito da Saúde",
    short: "Saúde",
    description:
      "Planos de saúde, rol da ANS, acesso a tratamentos, responsabilidade civil e ética profissional.",
  },
  {
    slug: "consumidor",
    name: "Direito do Consumidor",
    short: "Consumidor",
    description:
      "Relações de consumo, cobranças indevidas, compras pela internet e vícios de produto.",
  },
];

/**
 * Áreas que saíram da lista (Civil e Trabalho). Não aparecem em menus, filtros nem listas;
 * ficam aqui só para que os links antigos das análises dessas áreas continuem abrindo.
 */
export const retiredAreas: Area[] = [
  {
    slug: "civil",
    name: "Direito Civil",
    short: "Civil",
    description: "Contratos, responsabilidade civil, obrigações, posse e propriedade.",
  },
  {
    slug: "trabalhista",
    name: "Direito do Trabalho",
    short: "Trabalho",
    description: "Relações de emprego, verbas rescisórias, terceirização e reforma trabalhista.",
  },
];

/**
 * Atualização de um artigo depois de publicado (ex.: nova lei, novo julgamento).
 * Entra por PR revisado pelo Dr. Domingos; o merge publica. A fonte deve ser oficial
 * (lei consolidada, DOU, acórdão, ata), nunca só notícia.
 */
export type Revision = {
  /** AAAA-MM-DD */
  date: string;
  /** O que mudou no artigo, em uma ou duas frases. */
  summary: string;
  source: { label: string; url: string };
};

export type Section = { heading: string; paragraphs: string[]; quote?: string; bullets?: string[] };
export type Article = {
  /**
   * Publicação automática: "publicado" entra no ar sozinho na data de "date"
   * (fuso de Cuiabá); data futura = agendado. "rascunho" só aparece nas prévias da Vercel.
   * Os 7 primeiros artigos foram publicados por decisão do Dr. Domingos em 2026-12-12;
   * o de Direito Médico e da Saúde entrou como rascunho, aguardando revisão.
   */
  status?: "rascunho" | "publicado";
  slug: string;
  area: string;
  title: string;
  excerpt: string;
  date: string;
  readMinutes: number;
  type: "Análise" | "Jurisprudência" | "Súmula" | "Tese";
  references: string[];
  sections: Section[];
  officialSources?: { label: string; url: string }[];
  /** Histórico de atualizações após a publicação (mais antiga primeiro). */
  revisions?: Revision[];
  unreviewed?: boolean;
  /** Subáreas do blog (slugs de src/lib/library-search.ts) a que a análise pertence. */
  topics?: string[];
};

export const articles: Article[] = [
  {
    status: "publicado",
    slug: "recuperacao-judicial-produtor-rural-tema-1145",
    topics: ["recuperacao-produtor-rural"],
    officialSources: [
      {
        label: "STJ · Tema 1.145",
        url: "https://www.stj.jus.br/websecstj/cgi/revista/REJ.cgi/ITA?CodOrgaoJgdr=&SeqCgrmaSessao=&dt=20220803&formato=PDF&nreg=202003017730&salvar=false&seq=2186846&tipo=0",
      },
      {
        label: "Lei 11.101/2005 consolidada",
        url: "https://www2.camara.leg.br/legin/fed/lei/2005/lei-11101-9-fevereiro-2005-535663-normaatualizada-pl.html",
      },
    ],
    area: "agronegocio",
    title: "Recuperação judicial do produtor rural: o Tema 1.145 do STJ e a Lei 14.112/2020",
    excerpt:
      "O produtor pessoa física pode pedir recuperação judicial? O que o STJ decidiu e quais dívidas entram no processo.",
    date: "2026-11-03",
    readMinutes: 10,
    type: "Tese",
    references: [
      "Lei 11.101/2005, art. 48, §§2º a 5º",
      "Lei 14.112/2020",
      "Código Civil, arts. 971 e 984",
      "STJ, Tema 1.145 (REsp 1.905.573/MT e REsp 1.947.011/PR)",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "O art. 48 da Lei 11.101/2005 exige o exercício regular da atividade há mais de dois anos para o pedido de recuperação judicial. Para o produtor rural, a Lei 14.112/2020 passou a permitir a comprovação desse prazo por documentos contábeis e fiscais próprios da atividade, como o Livro Caixa Digital do Produtor Rural (LCDPR) e a declaração do Imposto de Renda.",
          "O Código Civil (art. 971) faculta ao empresário rural a inscrição na Junta Comercial, que o equipara ao empresário sujeito a registro.",
        ],
      },
      {
        heading: "Jurisprudência",
        paragraphs: [
          "No Tema 1.145, julgado sob o rito dos repetitivos, o STJ firmou que o produtor rural pode requerer recuperação judicial ao comprovar mais de dois anos de atividade, ainda que o registro na Junta Comercial seja recente, independentemente do tempo de registro. A sujeição de cada crédito é examinada separadamente pelo art. 49 da Lei 11.101/2005.",
          "Trata-se de precedente repetitivo, e não de súmula. A possibilidade de pedir recuperação não significa que todas as dívidas e garantias ficarão sujeitas ao plano; os requisitos de ingresso e a classificação dos créditos são questões distintas.",
        ],
        quote:
          "Ao produtor rural que exerça sua atividade de forma empresarial há mais de dois anos é facultado requerer a recuperação judicial, desde que esteja inscrito na Junta Comercial no momento em que formalizar o pedido.",
      },
      {
        heading: "Controvérsias",
        paragraphs: [
          "O art. 49, §6º, exige que os créditos sujeitos decorram exclusivamente da atividade rural e estejam discriminados nos documentos legais. Os §§7º e 8º regulam os recursos controlados, incluindo a sujeição daqueles não renegociados antes do pedido na forma legal. O §9º exclui dívidas contraídas nos três anos anteriores para adquirir propriedades rurais e suas garantias. O art. 11 da Lei 8.929/1994 também exclui créditos e garantias vinculados à CPR com liquidação física com antecipação de preço ou barter, ressalvado caso fortuito ou força maior que comprovadamente impeça a entrega, o que gera intenso debate entre credores e produtores.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "A recuperação do produtor exige preparo documental antes da crise se agravar.",
        ],
        bullets: [
          "Manter o LCDPR e a escrituração fiscal organizados e consistentes.",
          "Mapear quais dívidas são concursais e quais ficam fora do processo.",
          "Avaliar o momento do registro na Junta Comercial com orientação técnica.",
        ],
      },
    ],
  },
  {
    status: "publicado",
    slug: "funcao-social-propriedade-rural-desapropriacao",
    topics: ["propriedade-rural"],
    officialSources: [
      {
        label: "STF · ADI 3.865",
        url: "https://noticias.stf.jus.br/postsnoticias/funcao-social-e-requisito-para-impedir-desapropriacao-de-terras-produtivas-decide-stf/",
      },
    ],
    area: "agrario",
    title:
      "Função social da propriedade rural: critérios constitucionais e risco de desapropriação",
    excerpt:
      "Produtividade não basta. Os quatro requisitos do art. 186 da Constituição e como eles são aferidos na prática.",
    date: "2026-10-21",
    readMinutes: 8,
    type: "Análise",
    references: [
      "CF/88, arts. 184 a 186",
      "Lei 8.629/1993",
      "Lei 4.504/1964 (Estatuto da Terra)",
      "LC 76/1993",
      "STF, ADI 3.865 (2023)",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "O art. 186 da Constituição estabelece que a função social da propriedade rural é cumprida quando atende, simultaneamente, ao aproveitamento racional e adequado, à utilização adequada dos recursos naturais e preservação do meio ambiente, à observância das normas trabalhistas e à exploração que favoreça o bem-estar de proprietários e trabalhadores.",
          "A Lei 8.629/1993 regulamenta esses critérios, define os graus de utilização da terra (GUT) e de eficiência na exploração (GEE) e veda a desapropriação para reforma agrária da pequena e média propriedade, desde que o proprietário não possua outra (CF, art. 185).",
        ],
      },
      {
        heading: "Jurisprudência",
        paragraphs: [
          "Na ADI 3.865 (2023), o STF reconheceu a constitucionalidade dos arts. 6º e 9º da Lei 8.629/1993: produtividade e cumprimento da função social são requisitos simultâneos para impedir a desapropriação para reforma agrária.",
          "A decisão foi proferida em controle concentrado de constitucionalidade, não como súmula. A conclusão constitucional não dispensa procedimento próprio, contraditório e prova dos fatos; GUT e GEE não substituem a avaliação ambiental e trabalhista.",
        ],
        quote: "A propriedade atenderá a sua função social.",
      },
      {
        heading: "Controvérsias",
        paragraphs: [
          "O STF já decidiu na ADI 3.865 que a produtividade não dispensa o cumprimento da função social. No caso concreto, o debate pode recair sobre a prova do descumprimento dos requisitos legais. Também se discute a atualização dos índices de produtividade, ainda baseados em parâmetros antigos.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "O cumprimento da função social é também uma estratégia de proteção patrimonial.",
        ],
        bullets: [
          "Manter CAR, licenças ambientais e reserva legal regularizados.",
          "Documentar a produtividade com notas fiscais e laudos agronômicos.",
          "Garantir a conformidade trabalhista de empregados e safristas.",
        ],
      },
    ],
  },
  {
    status: "publicado",
    slug: "prescricao-responsabilidade-contratual-extracontratual",
    officialSources: [
      {
        label: "STJ · Prazo na responsabilidade contratual",
        url: "https://scon.stj.jus.br/SCON/GetInteiroTeorDoAcordao?dt_publicacao=27%2F01%2F2023&num_registro=202200342084",
      },
    ],
    area: "civil",
    title: "Prescrição na responsabilidade civil: três ou dez anos? O entendimento do STJ",
    excerpt:
      "A distinção entre dano contratual e extracontratual que muda o prazo para cobrar uma indenização.",
    date: "2026-10-07",
    readMinutes: 7,
    type: "Jurisprudência",
    references: [
      "Código Civil, art. 205",
      "Código Civil, art. 206, §3º, V",
      "STJ, EREsp 1.280.825 (2018)",
      "STJ, EREsp 1.281.594 (2019)",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "O art. 206, §3º, V, do Código Civil fixa em três anos a prescrição da pretensão de reparação civil. Já o art. 205 prevê o prazo geral de dez anos quando a lei não estabelecer prazo menor.",
        ],
      },
      {
        heading: "Jurisprudência",
        paragraphs: [
          "A Segunda Seção (EREsp 1.280.825) e a Corte Especial do STJ (EREsp 1.281.594) consolidaram que o prazo trienal se aplica à responsabilidade extracontratual, enquanto o inadimplemento contratual se sujeita em regra ao prazo decenal, quando não houver prazo específico aplicável.",
          "Esses julgados não são súmulas e a regra decenal não afasta prazos especiais previstos em lei. O art. 27 do CDC, por exemplo, trata da reparação por fato do produto ou serviço, não de toda cobrança decorrente de relação de consumo.",
        ],
        quote:
          "Nas controvérsias relacionadas à responsabilidade contratual, aplica-se a regra geral (art. 205 do CC/2002) que prevê dez anos de prazo prescricional.",
      },
      {
        heading: "Controvérsias",
        paragraphs: [
          "Persistem dúvidas em situações limítrofes, como danos causados durante a execução de um contrato a terceiros ou relações de consumo, em que o CDC prevê prazo próprio de cinco anos para o fato do produto ou serviço (art. 27).",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "Classificar corretamente a origem do dano é o primeiro passo de qualquer ação indenizatória.",
        ],
        bullets: [
          "Identificar se há vínculo contratual entre as partes.",
          "Verificar se incide regra especial (CDC, seguros, transporte).",
          "Identificar o termo inicial conforme a violação do direito e a exigibilidade da obrigação; a ciência inequívoca depende da hipótese analisada.",
        ],
      },
    ],
  },
  {
    status: "publicado",
    slug: "revisao-vida-toda-tema-1102-adis-2110-2111",
    topics: ["aposentadorias-e-revisoes"],
    officialSources: [
      {
        label: "Previdência · Nova tese do Tema 1.102 e modulação",
        url: "https://www.gov.br/previdencia/pt-br/assuntos/rpps/julgamentos/re-1276977-tema-1102-revisao-de-beneficios-no-rgps-revisao-da-vida-toda",
      },
    ],
    area: "previdenciario",
    title: "Revisão da vida toda: do Tema 1.102 ao julgamento das ADIs 2.110 e 2.111",
    excerpt:
      "Como o STF reverteu, na prática, a tese favorável aos aposentados e o que ainda pode ser discutido.",
    date: "2026-09-16",
    readMinutes: 9,
    type: "Jurisprudência",
    references: [
      "Lei 9.876/1999, art. 3º",
      "Lei 8.213/1991, art. 29",
      "STF, RE 1.276.977 (Tema 1.102)",
      "STF, ADIs 2.110 e 2.111 (2024/2025)",
      "STF, Tema 1.102, embargos (2025)",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "A Lei 9.876/1999 alterou o cálculo dos benefícios e criou, no art. 3º, uma regra de transição que considerava apenas os salários de contribuição a partir de julho de 1994. A tese da revisão buscava a aplicação da regra definitiva do art. 29 da Lei 8.213/1991, com todo o período contributivo, quando mais vantajosa.",
        ],
      },
      {
        heading: "Jurisprudência",
        paragraphs: [
          "Em 2022, o STF julgou o Tema 1.102 de forma favorável aos segurados. Em março de 2024, porém, no julgamento das ADIs 2.110 e 2.111, a Corte declarou constitucional a regra de transição e reconheceu seu caráter obrigatório, o que superou a tese. Em 2025, o STF definiu a modulação nas ADIs e, nos embargos do RE 1.276.977 concluídos em 25 de novembro, cancelou a tese anterior do Tema 1.102: o segurado enquadrado no art. 3º da Lei 9.876/1999 não pode optar pela regra definitiva, ainda que mais favorável.",
        ],
      },
      {
        heading: "Controvérsias",
        paragraphs: [
          "A modulação protege contra devolução os valores percebidos em virtude de decisões judiciais, definitivas ou provisórias, prolatadas até 5/4/2024. Afasta excepcionalmente honorários sucumbenciais, custas e perícias contábeis dos autores de ações pendentes de conclusão até essa data. Pagamentos e despesas já realizados são preservados nos limites da decisão. A situação individual exige exame do processo.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "O segurado deve avaliar outras revisões possíveis antes de desistir de melhorar o benefício.",
        ],
        bullets: [
          "Conferir o CNIS em busca de vínculos e salários não computados.",
          "Verificar tempo especial ou rural não reconhecido.",
          "Respeitar o prazo decadencial de dez anos (Lei 8.213/1991, art. 103).",
        ],
      },
    ],
  },
  {
    status: "publicado",
    slug: "exclusao-icms-base-pis-cofins-tema-69",
    topics: ["tributos-e-creditos"],
    officialSources: [
      {
        label: "STF · Modulação do Tema 69",
        url: "https://redir.stf.jus.br/paginadorpub/paginador.jsp?docID=769302023&docTP=TP",
      },
      {
        label: "STF · Tema 1.279 — alcance temporal da modulação",
        url: "https://portal.stf.jus.br/jurisprudenciaRepercussao/tema.asp?num=1279",
      },
    ],
    area: "tributario",
    title: "A exclusão do ICMS da base do PIS/Cofins: o Tema 69 e seus efeitos práticos",
    excerpt:
      "A “tese do século” firmada pelo STF, a modulação de efeitos e o que o contribuinte ainda pode recuperar.",
    date: "2026-10-28",
    readMinutes: 9,
    type: "Tese",
    references: [
      "CF/88, art. 195, I, “b”",
      "Lei 9.718/1998",
      "STF, RE 574.706 (Tema 69)",
      "STF, ED no RE 574.706 (2021)",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "O art. 195, I, “b”, da Constituição autoriza a incidência das contribuições sociais sobre a receita ou o faturamento. A controvérsia sempre esteve em saber se o ICMS destacado na nota fiscal integra, de fato, a receita da empresa ou se apenas transita por seu caixa em direção ao Estado.",
        ],
      },
      {
        heading: "Jurisprudência",
        paragraphs: [
          "No julgamento do RE 574.706, sob repercussão geral (Tema 69), o Supremo Tribunal Federal fixou que o ICMS não compõe a base de cálculo do PIS e da Cofins. Nos embargos de declaração, a Corte definiu que o valor a ser excluído é o ICMS destacado na nota fiscal, e não apenas o efetivamente recolhido.",
        ],
        quote: "O ICMS não compõe a base de cálculo para a incidência do PIS e da COFINS.",
      },
      {
        heading: "Controvérsias",
        paragraphs: [
          "A modulação fixou como marco temporal 15/03/2017, ressalvadas as ações judiciais e administrativas protocolizadas até essa data. Daí surgiram as chamadas “teses filhotes”, como a exclusão do ISS e do próprio PIS/Cofins de sua base, com desfechos distintos nos tribunais superiores.",
          "O Tema 1.279 do STF (RE 1.452.421) examina o alcance temporal dessa modulação e deve ser consultado ao delimitar períodos anteriores ao marco, inclusive em pedidos formulados depois dele. O Tema 69 não decidiu a exclusão do ISS nem das próprias contribuições de suas bases; não é correto transportar automaticamente sua conclusão para tributos distintos.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "Para o empresário, a tese não é apenas histórica: ela orienta a apuração corrente e pode gerar créditos a recuperar.",
        ],
        bullets: [
          "Revisar a apuração atual para garantir a exclusão do ICMS destacado.",
          "Verificar a existência de créditos dentro do prazo prescricional de cinco anos.",
          "Avaliar a via adequada: compensação administrativa ou ação judicial.",
        ],
      },
    ],
  },
  {
    status: "publicado",
    slug: "terceirizacao-sumula-331-tst",
    officialSources: [
      {
        label: "STF · Tema 1.118",
        url: "https://portal.stf.jus.br/jurisprudenciaRepercussao/tema.asp?num=1118",
      },
    ],
    area: "trabalhista",
    title: "Terceirização e responsabilidade subsidiária: a Súmula 331 do TST após a Reforma",
    excerpt:
      "Como a Lei 13.429/2017 e o entendimento do STF redesenharam a responsabilidade do tomador de serviços.",
    date: "2026-10-14",
    readMinutes: 8,
    type: "Súmula",
    references: [
      "Lei 6.019/1974, art. 5º-A, §5º",
      "Lei 13.429/2017",
      "TST, Súmula 331",
      "STF, ADPF 324 e RE 958.252 (Tema 725)",
      "STF, RE 1.298.647 (Tema 1.118, 2025)",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "Com a Lei 13.429/2017 e a Lei 13.467/2017, a Lei 6.019/1974 passou a admitir a terceirização de quaisquer atividades, inclusive a atividade principal, prevendo a responsabilidade subsidiária da contratante pelas obrigações trabalhistas do período da prestação.",
        ],
      },
      {
        heading: "Jurisprudência",
        paragraphs: [
          "O STF, no Tema 725, declarou lícita a terceirização de toda e qualquer atividade, mantida a responsabilidade subsidiária da contratante. A Súmula 331 do TST permanece como referência para a responsabilização do tomador que se beneficiou da mão de obra.",
          "É necessário separar os regimes: a contratante privada responde subsidiariamente nos termos do art. 5º-A, §5º, da Lei 6.019/1974; para a Administração Pública, o mero inadimplemento da prestadora não transfere automaticamente a dívida, conforme os Temas 246 e 1.118 do STF. A Súmula 331 deve ser interpretada em conformidade com esses precedentes, e não como proibição geral de terceirizar atividade-fim.",
        ],
        quote:
          "É lícita a terceirização ou qualquer outra forma de divisão do trabalho entre pessoas jurídicas distintas.",
      },
      {
        heading: "Controvérsias",
        paragraphs: [
          "No Tema 1.118 (RE 1.298.647), julgado em 2025, o STF afastou responsabilização da Administração fundada exclusivamente na inversão do ônus da prova. Cabe à parte autora comprovar comportamento negligente ou nexo de causalidade entre o dano e a conduta do poder público. A inércia após notificação formal idônea sobre inadimplemento caracteriza comportamento negligente. A Súmula 331 deve ser lida conforme os Temas 246, 725 e 1.118 do STF.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "Empresas contratantes devem tratar a fiscalização do terceirizado como gestão de risco.",
        ],
        bullets: [
          "Exigir comprovação mensal de recolhimentos de FGTS e INSS.",
          "Manter registros documentais da fiscalização contratual.",
          "Prever cláusulas de retenção e garantia no contrato de prestação.",
        ],
      },
    ],
  },
  {
    status: "publicado",
    slug: "cdc-instituicoes-financeiras-sumula-297",
    topics: ["contratos-bancarios"],
    officialSources: [
      {
        label: "STJ · REsp 2.015.514/PR",
        url: "https://www.stj.jus.br/websecstj/cgi/revista/REJ.cgi/ITA?CodOrgaoJgdr=&SeqCgrmaSessao=&dt=20230209&formato=HTML&nreg=202202262325&salvar=false&seq=2254813&tipo=0",
      },
    ],
    area: "bancario",
    title: "O CDC nos contratos bancários: alcance e limites da Súmula 297 do STJ",
    excerpt:
      "Bancos estão sujeitos ao Código de Defesa do Consumidor — mas isso não significa revisão automática de juros.",
    date: "2026-09-30",
    readMinutes: 7,
    type: "Súmula",
    references: [
      "CDC, arts. 3º, §2º, e 6º, V",
      "STJ, Súmula 297",
      "STF, ADI 2.591",
      "STJ, Súmula 382",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "O art. 3º, §2º, do CDC inclui expressamente as atividades bancárias, financeiras e de crédito no conceito de serviço. O art. 6º, V, assegura a revisão de cláusulas que se tornem excessivamente onerosas.",
        ],
      },
      {
        heading: "Jurisprudência",
        paragraphs: [
          "O STJ consolidou na Súmula 297 a aplicação do CDC às instituições financeiras, e o STF confirmou a constitucionalidade dessa incidência na ADI 2.591.",
        ],
        quote: "O Código de Defesa do Consumidor é aplicável às instituições financeiras.",
      },
      {
        heading: "Controvérsias",
        paragraphs: [
          "A aplicação do CDC não torna abusiva, por si só, a taxa acima de 12% ao ano (Súmula 382 do STJ). A taxa média do Banco Central é parâmetro, não teto automático. A revisão exige demonstração concreta de abusividade e desvantagem exagerada: superar a média em múltiplos predeterminados não basta. O REsp 2.015.514/PR é precedente de caso concreto, não tese repetitiva; a análise depende do tipo de operação, do risco, do momento da contratação e das demais condições do contrato.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "Ações revisionais bem-sucedidas dependem de prova técnica, não de alegações genéricas.",
        ],
        bullets: [
          "Obter o contrato e o histórico completo da operação.",
          "Comparar a taxa contratada com a média do Bacen.",
          "Avaliar a inversão do ônus da prova (CDC, art. 6º, VIII).",
        ],
      },
    ],
  },
  {
    // Rascunho: aparece só nas prévias da Vercel até a revisão do Dr. Domingos.
    status: "rascunho",
    slug: "rol-ans-cobertura-fora-do-rol-adi-7265",
    topics: ["planos-de-saude"],
    officialSources: [
      {
        label: "STF · ADI 7.265 — critérios para cobertura fora do rol",
        url: "https://noticias.stf.jus.br/postsnoticias/stf-fixa-criterios-para-que-planos-de-saude-cubram-tratamentos-fora-da-lista-da-ans/",
      },
      {
        label: "Lei 14.454/2022",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/Lei/L14454.htm",
      },
    ],
    area: "saude",
    title: "Rol da ANS e cobertura fora da lista: os critérios fixados pelo STF na ADI 7.265",
    excerpt:
      "Quando o plano de saúde deve custear tratamento que não está no rol da ANS, e o que o paciente precisa demonstrar.",
    date: "2026-12-12",
    readMinutes: 8,
    type: "Jurisprudência",
    references: ["Lei 9.656/1998, art. 10, §§12 e 13", "Lei 14.454/2022", "STF, ADI 7.265 (2025)"],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "A Lei 14.454/2022 alterou a Lei 9.656/1998 para dispor que o rol de procedimentos e eventos em saúde da ANS constitui a referência básica de cobertura dos planos contratados a partir de 1999 e dos adaptados. O §13 do art. 10 passou a prever a cobertura de tratamento não incluído no rol, desde que observados requisitos de comprovação técnica.",
        ],
      },
      {
        heading: "Jurisprudência",
        paragraphs: [
          "Em setembro de 2025, no julgamento da ADI 7.265, o STF validou a lei e deu interpretação conforme ao art. 10, §13, da Lei 9.656/1998. O rol permanece como referência, com exceções condicionadas a cinco requisitos cumulativos: prescrição por médico ou odontólogo assistente habilitado; inexistência de negativa expressa da ANS ou de proposta de atualização do rol pendente de análise; ausência de alternativa terapêutica adequada já prevista no rol; comprovação de eficácia e segurança segundo a medicina baseada em evidências; e registro na Anvisa.",
          "A decisão também trata do processo judicial: o paciente deve comprovar os requisitos e demonstrar que pediu a cobertura à operadora, com negativa, demora irrazoável ou omissão; o juiz deve consultar o NatJus ou outro órgão técnico, não bastando a prescrição do médico assistente; e, concedida a cobertura, a ANS deve ser comunicada para avaliar a inclusão no rol.",
        ],
      },
      {
        heading: "Controvérsias",
        paragraphs: [
          "A aplicação concreta dos critérios ainda gera debate, sobretudo quanto ao nível de evidência científica exigido, à definição de alternativa terapêutica adequada e à situação de processos em andamento. Os efeitos e o alcance temporal devem ser conferidos no acórdão publicado e na orientação dos tribunais.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "Antes de qualquer medida, a documentação médica e o histórico do pedido à operadora são decisivos.",
        ],
        bullets: [
          "Solicitar à operadora a negativa por escrito, com o fundamento.",
          "Reunir prescrição e relatório médico que expliquem por que as alternativas do rol não são adequadas ao caso.",
          "Verificar o registro do medicamento ou produto na Anvisa e a existência de estudos que sustentem a indicação.",
        ],
      },
    ],
  },
  {
    // Rascunho preparado a pedido do Dr. Domingos (2026-12-24): aguarda revisão antes de publicar.
    status: "rascunho",
    slug: "redirecionamento-execucao-fiscal-socio-tema-981",
    topics: ["execucao-fiscal", "defesas-na-execucao-fiscal"],
    officialSources: [
      {
        label: "STJ · Tema 981 dos repetitivos",
        url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&cod_tema_inicial=981&cod_tema_final=981",
      },
      {
        label: "STJ · Súmula 435",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=435",
      },
      {
        label: "STJ · Súmula 393",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=393",
      },
      {
        label: "STJ · Tema 961 dos repetitivos",
        url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&cod_tema_inicial=961&cod_tema_final=961",
      },
      {
        label: "Código Tributário Nacional (Lei 5.172/1966)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l5172compilado.htm",
      },
      {
        label: "Lei de Execução Fiscal (Lei 6.830/1980)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l6830.htm",
      },
    ],
    area: "execucoes-fiscais",
    title:
      "Execução fiscal contra o sócio: quando o redirecionamento é possível e como se defender",
    excerpt:
      "O que dizem a Súmula 435 e o Tema 981 do STJ sobre a cobrança da dívida da empresa no CPF do sócio ou administrador, e quais defesas o STJ admite.",
    date: "2026-12-24",
    readMinutes: 7,
    type: "Análise",
    references: [
      "CTN, art. 135, III",
      "Lei 6.830/1980",
      "STJ, Súmula 430",
      "STJ, Súmula 435",
      "STJ, Tema 981 (REsp 1.643.944, j. 25/05/2022)",
      "STJ, Súmula 393",
      "STJ, Tema 961 (REsp 1.358.837, j. 10/03/2021)",
      "STJ, Súmula 392",
      "STJ, Súmula 314",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "A regra é que a dívida tributária da empresa é cobrada da própria empresa. O art. 135, III, do Código Tributário Nacional abre a exceção: diretores, gerentes ou representantes de pessoas jurídicas de direito privado respondem pessoalmente pelos créditos resultantes de atos praticados com excesso de poderes ou infração de lei, contrato social ou estatutos. A Súmula 430 do STJ confirma: “O inadimplemento da obrigação tributária pela sociedade não gera, por si só, a responsabilidade solidária do sócio-gerente.”",
        ],
      },
      {
        heading: "Jurisprudência",
        paragraphs: [
          "Para o STJ, encerrar as atividades sem comunicar o Fisco é infração que autoriza o redirecionamento. A Súmula 435 diz:",
        ],
        quote:
          "Presume-se dissolvida irregularmente a empresa que deixar de funcionar no seu domicílio fiscal, sem comunicação aos órgãos competentes, legitimando o redirecionamento da execução fiscal para o sócio-gerente.",
      },
      {
        heading: "Quem pode ser incluído: o Tema 981",
        paragraphs: [
          "Em 25/05/2022, a Primeira Seção do STJ definiu, em recurso repetitivo, que o critério é quem administrava a empresa quando ela foi dissolvida irregularmente, e não quem administrava na data do fato gerador: “O redirecionamento da execução fiscal, quando fundado na dissolução irregular da pessoa jurídica executada ou na presunção de sua ocorrência, pode ser autorizado contra o sócio ou o terceiro não sócio, com poderes de administração na data em que configurada ou presumida a dissolução irregular, ainda que não tenha exercido poderes de gerência quando ocorrido o fato gerador do tributo não adimplido, conforme art. 135, III, do CTN.”",
          "Na prática, quem saiu da administração antes da dissolução irregular tem argumento forte para pedir a exclusão do polo passivo, e quem assumiu depois pode ser incluído mesmo que a dívida seja anterior.",
        ],
      },
      {
        heading: "Defesas admitidas pelo STJ",
        paragraphs: [
          "A Súmula 393 admite a exceção de pré-executividade na execução fiscal “relativamente às matérias conhecíveis de ofício que não demandem dilação probatória”, como ilegitimidade evidente ou prescrição demonstrada por documentos. Se o sócio for excluído do processo por essa via, o Tema 961 garante honorários: “Observado o princípio da causalidade, é cabível a fixação de honorários advocatícios, em exceção de pré-executividade, quando o sócio é excluído do polo passivo da execução fiscal, que não é extinta.”",
          "A Súmula 392 limita as correções da certidão de dívida ativa: a Fazenda pode substituí-la até a sentença dos embargos para corrigir erro material ou formal, mas é “vedada a modificação do sujeito passivo da execução”. E a Súmula 314 trata da demora: sem bens penhoráveis, o processo fica suspenso por um ano, e depois começa a correr a prescrição intercorrente de cinco anos.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "Cada caso depende das datas e dos documentos. Antes de escolher a defesa, vale reunir:",
        ],
        bullets: [
          "Contrato social e todas as alterações, com as datas de entrada e saída da administração.",
          "Comprovantes de que a empresa comunicou ao Fisco a mudança de endereço ou o encerramento, se houve.",
          "A certidão de dívida ativa e a certidão do oficial de justiça que apontou a empresa como não localizada.",
          "O histórico do processo, para verificar períodos de suspensão e possível prescrição.",
        ],
      },
    ],
  },
  {
    // Rascunho preparado a pedido do Dr. Domingos (2026-12-24): aguarda revisão antes de publicar.
    status: "rascunho",
    slug: "voo-internacional-dano-moral-temas-210-1240-stf",
    topics: ["bagagem-e-reembolso", "atrasos-e-cancelamentos"],
    officialSources: [
      {
        label: "STF · Tema 210 (RE 636.331)",
        url: "https://portal.stf.jus.br/jurisprudencia/obterInteiroTeor.asp?idDocumento=14028416",
      },
      {
        label: "STF · Tema 1240 (RE 1.394.401)",
        url: "https://portal.stf.jus.br/jurisprudencia/obterInteiroTeor.asp?idDocumento=765953143",
      },
      {
        label: "Código de Defesa do Consumidor (Lei 8.078/1990)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm",
      },
      {
        label: "Código Brasileiro de Aeronáutica (Lei 7.565/1986)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l7565compilado.htm",
      },
    ],
    area: "aereo",
    title: "Voo internacional com problema: o que vale para bagagem e o que vale para dano moral",
    excerpt:
      "O STF separou as regras: no dano material, prevalecem os limites das Convenções de Varsóvia e Montreal; no dano moral, não. Entenda os Temas 210 e 1240.",
    date: "2026-12-24",
    readMinutes: 6,
    type: "Análise",
    references: [
      "Constituição Federal, art. 178",
      "Código de Defesa do Consumidor (Lei 8.078/1990)",
      "Convenções de Varsóvia (1929) e de Montreal (1999)",
      "STF, Tema 210 (RE 636.331, j. 25/05/2017)",
      "STF, Tema 1240 (RE 1.394.401, j. 15/12/2022)",
      "STF, ARE 766.618 ED (j. 30/11/2023)",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "O art. 178 da Constituição manda observar, no transporte internacional, os acordos firmados pela União. As Convenções de Varsóvia e de Montreal, das quais o Brasil é parte, limitam o valor da indenização devida pelas companhias aéreas. Já o Código de Defesa do Consumidor prevê a reparação integral dos danos. O conflito entre essas normas chegou ao STF.",
        ],
      },
      {
        heading: "Dano material: prevalecem as convenções (Tema 210)",
        paragraphs: [
          "Em 25/05/2017, no RE 636.331, o STF julgou um caso de extravio de bagagem em voo internacional. A indenização por dano material, fixada acima do limite da Convenção de Varsóvia, foi reduzida ao patamar da legislação internacional. A tese, com a redação ajustada em 30/11/2023 (ARE 766.618 ED), é esta:",
        ],
        quote:
          "Nos termos do art. 178 da Constituição da República, as normas e os tratados internacionais limitadores da responsabilidade das transportadoras aéreas de passageiros, especialmente as Convenções de Varsóvia e Montreal, têm prevalência em relação ao Código de Defesa do Consumidor. O presente entendimento não se aplica às hipóteses de danos extrapatrimoniais.",
      },
      {
        heading: "Dano moral: as convenções não se aplicam (Tema 1240)",
        paragraphs: [
          "Em 15/12/2022, no RE 1.394.401, o STF reafirmou que os limites do Tema 210 valem só para a indenização por danos materiais e fixou a tese: “Não se aplicam as Convenções de Varsóvia e Montreal às hipóteses de danos extrapatrimoniais decorrentes de contrato de transporte aéreo internacional.” Assim, o dano moral por atraso, cancelamento ou extravio em voo internacional segue o Código de Defesa do Consumidor, sem o teto das convenções.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "O valor do dano moral depende das provas do caso concreto. Para não perder direitos, guarde:",
        ],
        bullets: [
          "Cartão de embarque, bilhete e comprovantes de compra.",
          "O registro de irregularidade de bagagem (RIB ou PIR) feito no aeroporto.",
          "Comunicações da companhia sobre atraso ou cancelamento, e notas de despesas extras (alimentação, hotel, transporte, roupas).",
          "Declaração especial de valor da bagagem, se foi feita no embarque.",
        ],
      },
    ],
  },
];

export const draftArticles = [...articles].sort((a, b) => b.date.localeCompare(a.date));
export const sortedArticles = [...articles].sort((a, b) => b.date.localeCompare(a.date));
export const lastUpdate = sortedArticles[0]?.date ?? "2026-11-06";

export const getArea = (slug: string) =>
  areas.find((a) => a.slug === slug) ?? retiredAreas.find((a) => a.slug === slug);
/** A área está na lista atual (não é uma das que saíram). */
export const isActiveArea = (slug: string) => areas.some((a) => a.slug === slug);
export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
export const formatDate = (d: string) =>
  new Date(d + "T12:00:00").toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

/** Data da atualização mais recente já em vigor (até hoje), ou undefined se o artigo nunca foi atualizado. */
export function lastRevisionDate(
  article: Pick<Article, "date" | "revisions">,
  today: string = todayInCuiaba(),
): string | undefined {
  const datas = (article.revisions ?? [])
    .map((r) => r.date)
    .filter((d) => d > article.date && d <= today)
    .sort();
  return datas.at(-1);
}

/** Atualizações já em vigor, da mais recente para a mais antiga. */
export function visibleRevisions(
  article: Pick<Article, "revisions">,
  today: string = todayInCuiaba(),
): Revision[] {
  return (article.revisions ?? [])
    .filter((r) => r.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Data de hoje no fuso de Cuiabá, no formato AAAA-MM-DD. */
export function todayInCuiaba(now: Date = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: "America/Cuiaba" });
}

/** Publicado e com data de hoje ou anterior: está no ar. */
export function isLive(article: Article, today: string = todayInCuiaba()): boolean {
  return article.status === "publicado" && article.date <= today;
}

/** Em produção só os que estão no ar; nas prévias da Vercel e no dev, também rascunhos e agendados. */
export function showDrafts(): boolean {
  if (typeof process === "undefined") return false;
  const env = process.env["VERCEL_ENV"];
  if (env) return env !== "production";
  return process.env["NODE_ENV"] !== "production";
}

/**
 * Análises no ar. Por padrão só as das áreas atuais; com includeRetired, também as das
 * áreas que saíram (para o link direto do artigo continuar abrindo).
 */
export function visibleArticles(
  includeDrafts: boolean,
  today: string = todayInCuiaba(),
  includeRetired = false,
): Article[] {
  return articles
    .filter((a) => includeRetired || isActiveArea(a.area))
    .filter((a) => includeDrafts || isLive(a, today))
    .sort((a, b) => b.date.localeCompare(a.date));
}
