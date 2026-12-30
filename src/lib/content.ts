import { isActiveArea, todayInCuiaba, type Article } from "./blog-meta";

export * from "./blog-meta";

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
          "No Tema 1.145, julgado sob o rito dos repetitivos, o STJ firmou que o produtor rural pode requerer recuperação judicial ao comprovar mais de dois anos de atividade, ainda que o registro na Junta Comercial seja recente. A sujeição de cada crédito é examinada separadamente pelo art. 49 da Lei 11.101/2005.",
          "Trata-se de precedente repetitivo, e não de súmula. A possibilidade de pedir recuperação não significa que todas as dívidas e garantias ficarão sujeitas ao plano; os requisitos de ingresso e a classificação dos créditos são questões distintas.",
        ],
        quote:
          "Ao produtor rural que exerça sua atividade de forma empresarial há mais de dois anos é facultado requerer a recuperação judicial, desde que esteja inscrito na Junta Comercial no momento em que formalizar o pedido recuperacional, independentemente do tempo de seu registro.",
      },
      {
        heading: "Controvérsias",
        paragraphs: [
          "O art. 49, §6º, exige que os créditos sujeitos decorram exclusivamente da atividade rural e estejam discriminados nos documentos legais. Os §§7º e 8º regulam os recursos controlados, incluindo a sujeição daqueles não renegociados antes do pedido na forma legal. O §9º exclui dívidas contraídas nos três anos anteriores para adquirir propriedades rurais e suas garantias. O art. 11 da Lei 8.929/1994 também exclui créditos e garantias vinculados à CPR com liquidação física, nos casos de antecipação do preço ou de barter, ressalvado caso fortuito ou força maior que comprovadamente impeça a entrega. A regra gera intenso debate entre credores e produtores.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "A recuperação do produtor exige preparo documental antes de a crise se agravar.",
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
          "O art. 186 da Constituição estabelece que a função social da propriedade rural é cumprida quando atende, simultaneamente, ao aproveitamento racional e adequado, à utilização adequada dos recursos naturais e à preservação do meio ambiente, à observância das normas trabalhistas e à exploração que favoreça o bem-estar de proprietários e trabalhadores.",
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
    topics: ["responsabilidade-civil", "contratos-civis"],
    officialSources: [
      {
        label: "Planalto · Código Civil (arts. 205 e 206)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm",
      },
      {
        label: "STJ · Prazo na responsabilidade contratual",
        url: "https://scon.stj.jus.br/SCON/GetInteiroTeorDoAcordao?dt_publicacao=27%2F01%2F2023&num_registro=202200342084",
      },
      {
        label: "Planalto · Lei 15.579/2026",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15579.htm",
      },
    ],
    area: "civil",
    title: "Prescrição na responsabilidade civil: três ou dez anos? O entendimento do STJ",
    excerpt:
      "A distinção entre dano contratual e extracontratual que muda o prazo para cobrar uma indenização.",
    date: "2026-10-07",
    revisions: [
      {
        date: "2026-12-28",
        summary:
          "Incluído o prazo de 20 anos criado pela Lei 15.579/2026 (Código Civil, art. 206, §6º) para vítimas de crimes contra a dignidade sexual de crianças e adolescentes.",
        source: {
          label: "Planalto · Lei 15.579/2026",
          url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15579.htm",
        },
      },
    ],
    readMinutes: 7,
    type: "Jurisprudência",
    references: [
      "Código Civil, art. 205",
      "Código Civil, art. 206, §3º, V",
      "Código Civil, art. 206, §6º (Lei 15.579/2026)",
      "STJ, EREsp 1.280.825 (2018)",
      "STJ, EREsp 1.281.594 (2019)",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "O art. 206, §3º, V, do Código Civil fixa em três anos a prescrição da pretensão de reparação civil. Já o art. 205 prevê o prazo geral de dez anos quando a lei não estabelecer prazo menor.",
          "A Lei 15.579, de 9 de dezembro de 2026, criou uma exceção no art. 206, §6º: é de vinte anos o prazo para a reparação civil de crianças e adolescentes vítimas de crimes contra a dignidade sexual, contado da data em que a vítima completar 18 anos. A lei vale desde a publicação e não traz regra de transição, de modo que a aplicação a fatos anteriores exige exame de cada caso.",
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
          "Persistem dúvidas em situações limítrofes, como danos causados a terceiros durante a execução de um contrato ou relações de consumo, em que o CDC prevê prazo próprio de cinco anos para o fato do produto ou serviço (art. 27).",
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
      {
        label: "STF · Tema 118 — ISS na base do PIS/Cofins",
        url: "https://portal.stf.jus.br/jurisprudenciaRepercussao/tema.asp?num=118",
      },
      {
        label: "STF · Notícia do julgamento do Tema 118",
        url: "https://noticias.stf.jus.br/postsnoticias/stf-decide-que-iss-nao-integra-base-de-calculo-do-pis-e-da-cofins/",
      },
    ],
    revisions: [
      {
        date: "2026-12-30",
        summary:
          "Incluídos o julgamento do Tema 118 (ISS na base do PIS e da Cofins), de 21/10/2026, o resultado do Tema 1.279 sobre o alcance da modulação e o fim do PIS e da Cofins a partir de 2027.",
        source: {
          label: "STF · Notícia: ISS não integra a base do PIS/Cofins",
          url: "https://noticias.stf.jus.br/postsnoticias/stf-decide-que-iss-nao-integra-base-de-calculo-do-pis-e-da-cofins/",
        },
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
      "STF, RE 1.452.421 (Tema 1.279, 2023)",
      "STF, RE 592.616 (Tema 118, 2026)",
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
          "A modulação fixou como marco temporal 15/03/2017, ressalvadas as ações judiciais e administrativas protocolizadas até essa data. Em 2023, no Tema 1.279 (RE 1.452.421), o STF confirmou o alcance dessa regra: fora das ressalvas, não cabe restituição nem compensação quando o fato gerador ocorreu antes de 15/03/2017, ainda que o pedido seja posterior.",
          "Do Tema 69 surgiram as chamadas “teses filhotes”. A do ISS foi decidida em 21/10/2026: no Tema 118 (RE 592.616), o STF concluiu, por maioria, que o ISS não integra a base de cálculo do PIS e da Cofins. É preciso acompanhar a publicação do acórdão e eventual modulação antes de definir os períodos recuperáveis.",
          "A exclusão do PIS e da Cofins de sua própria base é outra discussão (Tema 1.067, RE 1.233.096). A conclusão do Tema 69 não se transporta automaticamente para tributos distintos.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "Para o empresário, a tese orienta a conferência dos períodos já apurados e pode gerar créditos a recuperar. A Emenda Constitucional 132/2023 prevê a extinção do PIS e da Cofins a partir de 2027, com a cobrança da CBS, mas os valores pagos a mais antes disso continuam sujeitos ao prazo legal.",
        ],
        bullets: [
          "Revisar as apurações até dezembro de 2026 para confirmar a exclusão do ICMS destacado.",
          "Verificar a existência de créditos dentro do prazo prescricional de cinco anos.",
          "Avaliar a via adequada: compensação administrativa ou ação judicial.",
        ],
      },
    ],
  },
  {
    status: "publicado",
    slug: "terceirizacao-sumula-331-tst",
    topics: ["terceirizacao-e-vinculo"],
    officialSources: [
      {
        label: "Planalto · Lei 6.019/1974 (art. 5º-A, §5º)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l6019.htm",
      },
      {
        label: "STF · Tema 1.118",
        url: "https://portal.stf.jus.br/jurisprudenciaRepercussao/tema.asp?num=1118",
      },
      {
        label: "TST · Resolução 225/2025",
        url: "https://juslaboris.tst.jus.br/handle/20.500.12178/251919",
      },
    ],
    revisions: [
      {
        date: "2026-12-30",
        summary: "Incluído o cancelamento do item I da Súmula 331 pela Resolução 225/2025 do TST.",
        source: {
          label: "TST · Resolução 225/2025",
          url: "https://juslaboris.tst.jus.br/handle/20.500.12178/251919",
        },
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
      "TST, Súmula 331 (item I cancelado pela Resolução 225/2025)",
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
          "O STF, no Tema 725, declarou lícita a terceirização de toda e qualquer atividade, mantida a responsabilidade subsidiária da contratante. Em 30/06/2025, o Pleno do TST cancelou o item I da Súmula 331, pela Resolução 225/2025. Os demais itens da súmula permanecem como referência para a responsabilização do tomador que se beneficiou da mão de obra.",
          "É necessário separar os regimes: a contratante privada responde subsidiariamente nos termos do art. 5º-A, §5º, da Lei 6.019/1974; para a Administração Pública, o mero inadimplemento da prestadora não transfere automaticamente a dívida, conforme os Temas 246 e 1.118 do STF. A Súmula 331 deve ser interpretada em conformidade com esses precedentes, e não como proibição geral de terceirizar atividade-fim.",
        ],
        quote:
          "É lícita a terceirização ou qualquer outra forma de divisão do trabalho entre pessoas jurídicas distintas, independentemente do objeto social das empresas envolvidas, mantida a responsabilidade subsidiária da empresa contratante.",
      },
      {
        heading: "Controvérsias",
        paragraphs: [
          "No Tema 1.118 (RE 1.298.647), julgado em 2025, o STF afastou a responsabilização da Administração fundada exclusivamente na inversão do ônus da prova. Cabe à parte autora comprovar comportamento negligente ou nexo de causalidade entre o dano e a conduta do poder público. A inércia após notificação formal idônea sobre inadimplemento caracteriza comportamento negligente.",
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
    // Publicado por aprovação do Dr. Domingos em 2026-12-24.
    status: "publicado",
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
    date: "2026-12-24",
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
    // Publicado por aprovação do Dr. Domingos em 2026-12-24.
    status: "publicado",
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
    // Regras conferidas em 2026-12-27 no texto compilado da ANAC. Publicação automática autorizada em 2026-12-24.
    status: "publicado",
    slug: "voo-atrasado-cancelado-resolucao-anac-813-2026",
    topics: ["atrasos-e-cancelamentos"],
    officialSources: [
      {
        label: "ANAC · Resolução 400/2016 (texto compilado)",
        url: "https://pergamum.anac.gov.br/pergamum/vinculos/RA2016-0400.pdf",
      },
      {
        label: "ANAC · Resolução 813/2026",
        url: "https://pergamum.anac.gov.br/pergamum/vinculos/RA2026-0813.pdf",
      },
      {
        label: "Código Brasileiro de Aeronáutica (Lei 7.565/1986)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l7565compilado.htm",
      },
    ],
    area: "aereo",
    title: "Voo atrasado ou cancelado: o que mudou nas regras da ANAC em 2026",
    excerpt:
      "A Resolução 813/2026 alterou a Resolução 400 da ANAC. Veja a partir de quando a companhia deve alimentação, hospedagem, informação, reacomodação e reembolso.",
    date: "2026-12-27",
    readMinutes: 5,
    type: "Análise",
    references: [
      "Resolução ANAC 400/2016, arts. 20, 21 e 26 a 29 (com os arts. 27-A e 27-B)",
      "Resolução ANAC 813/2026",
      "Resolução ANAC 819/2026 (datas de vigência)",
    ],
    sections: [
      {
        heading: "Quais regras mudaram e desde quando",
        paragraphs: [
          "Os direitos do passageiro em atrasos, cancelamentos e preterição de embarque estão na Resolução 400/2016 da ANAC. A Resolução 813/2026, publicada em 25/09/2026, mudou parte desse texto. A maior parte vale desde 26/10/2026. As novas regras sobre informação ao passageiro (art. 20) valem desde 25/11/2026, data definida pela Resolução 819/2026.",
        ],
      },
      {
        heading: "Assistência durante a espera",
        paragraphs: [
          "A assistência é devida em caso de atraso, cancelamento, interrupção do serviço ou preterição de embarque:",
        ],
        bullets: [
          "Espera superior a 2 horas: alimentação adequada, por refeição, crédito ou solução equivalente.",
          "Espera superior a 4 horas, quando for necessário pernoitar: hospedagem, com transporte de ida e volta.",
          "Quem mora na cidade do aeroporto de origem pode não receber hospedagem, mas tem direito ao transporte de ida e volta para casa.",
          "Passageiros com deficiência ou mobilidade reduzida e seus acompanhantes têm direito à hospedagem mesmo sem pernoite, salvo se aceitarem expressamente outra acomodação adequada.",
          "Em casos como falta comprovada de fornecedores, a companhia pode reembolsar em até 7 dias as despesas razoáveis e comprovadas do passageiro com alimentação, transporte e hospedagem.",
        ],
      },
      {
        heading: "Informação clara e atualizada",
        paragraphs: [
          "Assim que souber do problema, a companhia deve avisar o passageiro, inclusive pelos canais digitais, e manter as informações atualizadas: situação e previsão do voo, alternativas disponíveis e como receber a assistência. Nos canais digitais devem aparecer a data e a hora da última atualização. O motivo do atraso ou do cancelamento deve ser informado por escrito quando o passageiro pedir.",
        ],
      },
      {
        heading: "Reacomodação ou reembolso",
        paragraphs: [
          "Esta parte não mudou. Em atraso superior a 4 horas, cancelamento, interrupção ou preterição, é o passageiro quem escolhe entre reacomodação, reembolso ou outro meio de transporte. A reacomodação é gratuita e pode ser em voo de outra companhia. O prazo do reembolso é de 7 dias, contados do pedido.",
        ],
      },
      {
        heading: "Assistência não é indenização",
        paragraphs: [
          "O texto novo separa as duas coisas: a assistência material não se confunde com a reparação civil, e prestá-la não significa que a companhia reconheceu culpa. O direito à indenização depende das provas de cada caso. Convém guardar:",
        ],
        bullets: [
          "Cartão de embarque, bilhete e mensagens da companhia.",
          "A declaração escrita do motivo do atraso ou do cancelamento.",
          "Notas de alimentação, hospedagem e transporte pagos durante a espera.",
          "O protocolo de atendimento da companhia e, se houver, o da reclamação à ANAC.",
        ],
      },
    ],
  },
  {
    // Publicado por aprovação do Dr. Domingos em 2026-12-24.
    status: "publicado",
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
  {
    // Publicado por aprovação do Dr. Domingos em 2026-12-24.
    status: "publicado",
    slug: "icms-st-difal-base-pis-cofins-temas-1125-1372",
    topics: ["tributos-e-creditos"],
    officialSources: [
      {
        label: "STJ · Tema 1125 dos repetitivos",
        url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&cod_tema_inicial=1125&cod_tema_final=1125",
      },
      {
        label: "STJ · Tema 1372 dos repetitivos",
        url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&cod_tema_inicial=1372&cod_tema_final=1372",
      },
      {
        label: "STJ · Acórdão dos embargos no Tema 1372 (EDcl no REsp 2.174.178)",
        url: "https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202403730220&dt_publicacao=17/12/2026",
      },
      {
        label: "STJ · Notícia do julgamento do Tema 1372 e da modulação",
        url: "https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2026/01102026-ICMS-Difal-nao-integra-base-de-calculo-do-PIS-e-da-Cofins--confirma-Primeira-Secao--colegiado-modula-efeitos-do.aspx",
      },
      {
        label: "PGFN · ICMS e tributos na base do PIS/Cofins",
        url: "https://www.gov.br/pgfn/pt-br/cidadania-tributaria/por-assunto/pis-cofins-2/base-de-calculo-de-pis-cofins-1/icms-e-tributos-na-base-de-calculo-pis-cofins",
      },
      {
        label: "PGFN · Parecer SEI nº 71/2025/MF (ICMS-DIFAL)",
        url: "https://www.gov.br/pgfn/pt-br/assuntos/representacao-judicial/lista-dispensa-contestar-recorrer/parecer-sei-no-71-2025-mf.pdf",
      },
      {
        label: "Planalto · Emenda Constitucional 132/2023",
        url: "https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc132.htm",
      },
      {
        label: "STJ · Súmula 213",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=213",
      },
      {
        label: "STJ · Súmula 461",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=461",
      },
      {
        label: "Código Tributário Nacional (Lei 5.172/1966)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l5172compilado.htm",
      },
    ],
    area: "tributario",
    title:
      "ICMS-ST e ICMS-DIFAL fora da base do PIS/Cofins: o que decidiu o STJ nos Temas 1125 e 1372",
    excerpt:
      "Depois do Tema 69 do STF, o STJ estendeu a lógica ao ICMS-ST do contribuinte substituído e ao ICMS-DIFAL. Veja as teses, o marco de 15/03/2017 e como recuperar valores.",
    date: "2026-12-24",
    revisions: [
      {
        date: "2026-12-26",
        summary:
          "Incluídos a modulação dos efeitos (marco de 15/03/2017), as datas e a situação dos Temas 1125 e 1372, a posição da PGFN e o fim do PIS e da Cofins a partir de 2027.",
        source: {
          label: "STJ · Tema 1372 dos repetitivos",
          url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&cod_tema_inicial=1372&cod_tema_final=1372",
        },
      },
      {
        date: "2026-12-27",
        summary:
          "Incluído o julgamento dos embargos de declaração no REsp 2.174.178 (Tema 1372): acolhidos em parte, só para esclarecimento, com a tese e a modulação mantidas.",
        source: {
          label: "STJ · EDcl no REsp 2.174.178",
          url: "https://processo.stj.jus.br/SCON/GetInteiroTeorDoAcordao?num_registro=202403730220&dt_publicacao=17/12/2026",
        },
      },
      {
        date: "2026-12-28",
        summary:
          "Incluído o prazo para habilitar o crédito reconhecido na Justiça, previsto nos §§ 2º e 3º do art. 168 do CTN pela Lei Complementar 236/2026.",
        source: {
          label: "Planalto · Lei Complementar 236/2026",
          url: "https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp236.htm",
        },
      },
    ],
    readMinutes: 8,
    type: "Análise",
    references: [
      "STF, Tema 69 (RE 574.706)",
      "STJ, Tema 1125 (REsp 1.896.678 e REsp 1.958.265)",
      "STJ, Tema 1372 (REsp 2.174.178, REsp 2.181.166 e REsp 2.191.532)",
      "STJ, EDcl no REsp 2.174.178, julgados em 09/12/2026",
      "STJ, Súmula 213",
      "STJ, Súmula 461",
      "PGFN, Parecer SEI nº 71/2025/MF",
      "CTN, art. 168, §§ 2º e 3º (LC 236/2026)",
      "ADCT, art. 126 (EC 132/2023)",
    ],
    sections: [
      {
        heading: "Ponto de partida: o Tema 69",
        paragraphs: [
          "Em 2017, no RE 574.706 (Tema 69), o STF fixou que “O ICMS não compõe a base de cálculo para a incidência do PIS e da Cofins.” A partir daí, os contribuintes passaram a discutir outras parcelas do ICMS embutidas na receita.",
        ],
      },
      {
        heading: "ICMS-ST do contribuinte substituído (Tema 1125)",
        paragraphs: [
          "Na substituição tributária progressiva, o ICMS é recolhido antes, por outro elemento da cadeia, e repassado no preço. Em 13/12/2023, em recurso repetitivo, a Primeira Seção do STJ decidiu a favor do contribuinte substituído. A decisão é definitiva: o último processo do tema (REsp 1.958.265) transitou em julgado em 14/11/2024. A tese é esta:",
        ],
        quote:
          "O ICMS-ST não compõe a base de cálculo da Contribuição ao PIS e da COFINS devidas pelo contribuinte substituído no regime de substituição tributária progressiva.",
      },
      {
        heading: "ICMS-DIFAL (Tema 1372)",
        paragraphs: [
          "Em 20/08/2026, a Primeira Seção do STJ aplicou o mesmo raciocínio ao diferencial de alíquotas, com acórdão publicado em 28/08/2026: “O ICMS-DIFAL (Diferencial de Alíquotas do Imposto sobre a Circulação de Mercadorias e Serviços) não compõe a base de cálculo da Contribuição ao PIS e da COFINS.”",
          "Dois dos três processos do tema (REsp 2.181.166 e REsp 2.191.532) transitaram em julgado em 23/10/2026. No terceiro, o REsp 2.174.178, a Primeira Seção julgou embargos de declaração em 09/12/2026, com acórdão publicado em 17/12/2026.",
          "Os embargos, apresentados pela empresa contribuinte, foram acolhidos em parte, por unanimidade e sem mudar o resultado. A tese e a modulação foram mantidas. Na consulta de 26/12/2026, a página do tema ainda não registrava o trânsito em julgado desse terceiro processo.",
        ],
      },
      {
        heading: "Desde quando vale: a modulação dos efeitos",
        paragraphs: [
          "Nos dois temas o STJ limitou os efeitos no tempo, seguindo o que o STF fez no Tema 69. As teses valem a partir de 15/03/2017, data do julgamento do RE 574.706, ressalvadas as ações judiciais e os procedimentos administrativos em curso naquela data. No Tema 1125, esse marco foi esclarecido em embargos de declaração, em acórdão publicado em 26/06/2024.",
          "No Tema 1372, a empresa pediu nos embargos que a modulação fosse afastada ou que a ressalva alcançasse ações mais recentes. O STJ não aceitou. Esclareceu que nem o processo escolhido como representativo da controvérsia, ajuizado em 02/09/2020, escapa do marco: “o direito à restituição ou à compensação alcança apenas os valores recolhidos a partir de 15/3/2017.”",
          "O acórdão também explicou como os dois limites convivem. A prescrição de cinco anos indica até onde o contribuinte pode, em tese, voltar no tempo, e a modulação define quais recolhimentos desse período são indevidos. Prevalece o limite mais recente.",
          "Na prática, quem não tinha ação nem pedido administrativo em curso em 15/03/2017 não recupera valores de fatos geradores anteriores a essa data. Além da modulação, corre o prazo de cinco anos para pedir a restituição (art. 168 do CTN), que costuma ser o limite mais relevante para quem ainda não entrou com o pedido.",
        ],
      },
      {
        heading: "O que diz a Fazenda Nacional",
        paragraphs: [
          "A PGFN incluiu as duas matérias na sua lista de dispensa de contestar e recorrer. Para o ICMS-DIFAL, o Parecer SEI nº 71/2025/MF, anterior ao julgamento do Tema 1372, restringe a dispensa às operações interestaduais destinadas a consumidor final não contribuinte do ICMS. Quando o destinatário é contribuinte, o caso pede análise própria.",
        ],
      },
      {
        heading: "A partir de 2027: fim do PIS e da Cofins",
        paragraphs: [
          "A Reforma Tributária (EC 132/2023, que incluiu o art. 126 no ADCT) prevê a cobrança da CBS a partir de 2027 e a extinção do PIS e da Cofins. As teses continuam importantes para recuperar o que foi pago a mais nos períodos anteriores, dentro do prazo legal.",
        ],
      },
      {
        heading: "Como recuperar o que foi pago a mais",
        paragraphs: [
          "A Súmula 213 do STJ diz que “O mandado de segurança constitui ação adequada para a declaração do direito à compensação tributária.” E a Súmula 461 permite escolher a forma de receber: “O contribuinte pode optar por receber, por meio de precatório ou por compensação, o indébito tributário certificado por sentença declaratória transitada em julgado.”",
          "Quem vence na Justiça e escolhe a compensação também precisa olhar o calendário. A Lei Complementar 236, de 4 de setembro de 2026, incluiu no art. 168 do CTN a regra de que o prazo de cinco anos vale para a habilitação do crédito perante a administração tributária, contado da certificação do trânsito em julgado.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: ["Antes de pedir a restituição ou compensação, vale levantar:"],
        bullets: [
          "Os regimes de apuração do PIS e da Cofins nos últimos cinco anos.",
          "As notas fiscais com ICMS-ST ou DIFAL destacado ou embutido no preço.",
          "No DIFAL, se o destinatário era consumidor final não contribuinte ou contribuinte do ICMS.",
          "Se já existe ação judicial ou pedido administrativo sobre o tema, para evitar duplicidade.",
        ],
      },
    ],
  },
  {
    // Publicado por aprovação do Dr. Domingos em 2026-12-24.
    status: "publicado",
    slug: "posse-bem-publico-terra-rural-sumulas-619-637",
    topics: ["regularizacao-fundiaria", "propriedade-rural"],
    officialSources: [
      {
        label: "STJ · Súmula 619",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=619",
      },
      {
        label: "STJ · Súmula 637",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=637",
      },
      {
        label: "STJ · Súmula 354",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=354",
      },
      {
        label: "Lei da Reforma Agrária (Lei 8.629/1993)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l8629.htm",
      },
      {
        label: "Estatuto da Terra (Lei 4.504/1964)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l4504.htm",
      },
    ],
    area: "agrario",
    title:
      "Posse em terra pública e conflitos possessórios: o que dizem as Súmulas 619, 637 e 354 do STJ",
    excerpt:
      "Quem ocupa área pública não tem posse, e sim detenção. Entenda os efeitos para benfeitorias, ações possessórias e desapropriação para reforma agrária.",
    date: "2026-12-24",
    readMinutes: 6,
    type: "Análise",
    references: [
      "Código Civil, art. 102",
      "Lei 8.629/1993",
      "STJ, Súmula 619",
      "STJ, Súmula 637",
      "STJ, Súmula 354",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "O Código Civil, no art. 102, estabelece que os bens públicos não estão sujeitos a usucapião. Por isso, a ocupação de terra pública, inclusive devoluta ou de assentamento, não gera os mesmos direitos da posse sobre área particular.",
        ],
      },
      {
        heading: "Ocupação de bem público é detenção",
        paragraphs: ["A Corte Especial do STJ resumiu o entendimento na Súmula 619:"],
        quote:
          "A ocupação indevida de bem público configura mera detenção, de natureza precária, insuscetível de retenção ou indenização por acessões e benfeitorias.",
      },
      {
        heading: "O ente público pode entrar na disputa entre particulares",
        paragraphs: [
          "Quando dois particulares disputam a posse de uma área que pode ser pública, a Súmula 637 permite a intervenção do Estado: “O ente público detém legitimidade e interesse para intervir, incidentalmente, na ação possessória entre particulares, podendo deduzir qualquer matéria defensiva, inclusive, se for o caso, o domínio.”",
        ],
      },
      {
        heading: "Invasão e desapropriação para reforma agrária",
        paragraphs: [
          "No caso de imóvel particular, a Súmula 354 protege o proprietário cuja área foi ocupada: “A invasão do imóvel é causa de suspensão do processo expropriatório para fins de reforma agrária.”",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "Em qualquer conflito sobre terra rural, a primeira pergunta é se a área é pública ou particular. Vale reunir:",
        ],
        bullets: [
          "Matrícula e cadeia dominial do imóvel no cartório de registro.",
          "CCIR, CAR e georreferenciamento, quando houver.",
          "Registro de ocorrências e fotografias, em caso de invasão.",
        ],
      },
    ],
  },
  {
    // Publicado por aprovação do Dr. Domingos em 2026-12-24.
    status: "publicado",
    slug: "alongamento-divida-rural-capitalizacao-sumulas-298-93",
    topics: ["renegociacao-dividas-rurais", "credito-e-cpr"],
    officialSources: [
      {
        label: "STJ · Súmula 298",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=298",
      },
      {
        label: "STJ · Súmula 93",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=93",
      },
      {
        label: "Cédula de Produto Rural (Lei 8.929/1994)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l8929.htm",
      },
      {
        label: "Lei do Agro (Lei 13.986/2020)",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/lei/l13986.htm",
      },
      {
        label: "Banco Central · Resolução CMN 5.314/2026",
        url: "https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=Resolu%C3%A7%C3%A3o%20CMN&numero=5314",
      },
      {
        label: "Banco Central · Voto 42/2026 do CMN",
        url: "https://normativos.bcb.gov.br/Votos/CMN/202642/Voto_do_CMN_42_2026.pdf",
      },
    ],
    area: "agronegocio",
    title:
      "Dívida de crédito rural: alongamento é direito do produtor (Súmula 298) e os juros da cédula (Súmula 93)",
    excerpt:
      "A Súmula 298 do STJ trata o alongamento previsto em lei como direito do devedor; desde julho de 2026, o Manual de Crédito Rural fala em conveniência do banco. Entenda os dois pontos e a regra dos juros.",
    date: "2026-12-24",
    revisions: [
      {
        date: "2026-12-27",
        summary:
          "Incluída a mudança da Resolução CMN 5.314/2026 no Manual de Crédito Rural, em vigor desde 01/07/2026, sobre a prorrogação de dívidas rurais, e a relação dela com a Súmula 298.",
        source: {
          label: "Banco Central · Voto 42/2026 do CMN",
          url: "https://normativos.bcb.gov.br/Votos/CMN/202642/Voto_do_CMN_42_2026.pdf",
        },
      },
    ],
    readMinutes: 6,
    type: "Análise",
    references: [
      "Decreto-Lei 167/1967 (cédulas de crédito rural)",
      "Resolução CMN 5.314/2026 (Manual de Crédito Rural, item 2-6-4)",
      "STJ, Súmula 298",
      "STJ, Súmula 93",
    ],
    sections: [
      {
        heading: "Alongamento: direito do devedor",
        paragraphs: [
          "Quando a lei prevê o alongamento ou a prorrogação de dívidas rurais e o produtor preenche os requisitos, o banco não pode tratar o pedido como favor. A Súmula 298 do STJ é direta:",
        ],
        quote:
          "O alongamento de dívida originada de crédito rural não constitui faculdade da instituição financeira, mas, direito do devedor nos termos da lei.",
      },
      {
        heading: "O que mudou em 1º de julho de 2026",
        paragraphs: [
          "A Resolução CMN 5.314/2026 alterou o item 2-6-4 do Manual de Crédito Rural, que trata da prorrogação pelos mesmos encargos do contrato. O texto passou a dizer que a instituição financeira está autorizada a prorrogar “por sua conveniência e decisão”, mediante solicitação do mutuário. O voto que propôs a mudança afirma que a finalidade da regra é autorizar, e não obrigar, a prorrogação.",
          "Continuam exigidas a prova da dificuldade temporária de pagamento e a capacidade de pagar no novo prazo. As hipóteses também foram mantidas: dificuldade de comercialização, frustração de safra, ocorrências prejudiciais à exploração e dificuldade de caixa por perdas climáticas acumuladas.",
          "A Súmula 298 não foi cancelada, mas ela reconhece o direito “nos termos da lei”. Por isso, a discussão passa a ser qual é a base do pedido: quando o alongamento está previsto em lei, a súmula se aplica; quando o pedido se apoia só no Manual, o banco tende a invocar a nova redação. Como os tribunais vão tratar a mudança ainda é uma questão em aberto.",
        ],
      },
      {
        heading: "Capitalização de juros nas cédulas",
        paragraphs: [
          "Por outro lado, a Súmula 93 admite a capitalização de juros nas cédulas: “A legislação sobre cédulas de crédito rural, comercial e industrial admite o pacto de capitalização de juros.” O ponto de discussão, então, passa a ser se a capitalização foi efetivamente pactuada no título e se os encargos seguem as regras do crédito rural.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: ["Em renegociação de dívida rural, vale organizar:"],
        bullets: [
          "As cédulas e aditivos, com as cláusulas de juros e encargos.",
          "Provas da frustração de safra ou da queda de renda que justificam o pedido (laudos, notas, decretos de emergência).",
          "O pedido de prorrogação feito ao banco, por escrito, e a resposta recebida.",
        ],
      },
    ],
  },
  {
    // Publicado por aprovação do Dr. Domingos em 2026-12-24.
    status: "publicado",
    slug: "golpes-fraudes-bancarias-sumula-479",
    topics: ["golpes-e-fraudes"],
    officialSources: [
      {
        label: "STJ · Súmula 479",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=479",
      },
      {
        label: "STJ · Súmula 297",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=297",
      },
      {
        label: "Código de Defesa do Consumidor (Lei 8.078/1990)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm",
      },
      {
        label: "Lei do Sistema Financeiro Nacional (Lei 4.595/1964)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l4595.htm",
      },
    ],
    area: "bancario",
    title: "Golpes e fraudes bancárias: quando o banco responde pelo prejuízo (Súmula 479 do STJ)",
    excerpt:
      "Fraude praticada por terceiros dentro das operações do banco é risco da atividade. Entenda a Súmula 479 e o que fazer logo após o golpe.",
    date: "2026-12-24",
    readMinutes: 5,
    type: "Análise",
    references: ["Código de Defesa do Consumidor, art. 14", "STJ, Súmula 297", "STJ, Súmula 479"],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "A Súmula 297 do STJ afirma que “O Código de Defesa do Consumidor é aplicável às instituições financeiras.” Pelo art. 14 do CDC, o fornecedor de serviços responde, independentemente de culpa, pelos danos causados por defeitos na prestação do serviço.",
        ],
      },
      {
        heading: "Fraude de terceiros é risco do banco",
        paragraphs: [
          "O STJ entende que fraudes dentro das operações bancárias fazem parte do risco do negócio (fortuito interno). A Súmula 479 diz:",
        ],
        quote:
          "As instituições financeiras respondem objetivamente pelos danos gerados por fortuito interno relativo a fraudes e delitos praticados por terceiros no âmbito de operações bancárias.",
      },
      {
        heading: "Limites",
        paragraphs: [
          "A responsabilidade não é automática em todo caso. A discussão costuma girar em torno de a fraude ter ocorrido dentro dos sistemas e serviços do banco, ou de a operação fugir do perfil do cliente sem que o banco a bloqueasse. Cada caso depende das provas.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: ["Logo depois do golpe:"],
        bullets: [
          "Avisar o banco imediatamente e anotar o protocolo.",
          "Registrar boletim de ocorrência.",
          "Guardar extratos, mensagens, prints e comprovantes das transações contestadas.",
          "Pedir por escrito a contestação das operações e o bloqueio dos valores.",
        ],
      },
    ],
  },
  {
    // Publicado por aprovação do Dr. Domingos em 2026-12-24.
    status: "publicado",
    slug: "aposentadoria-rural-prova-sumulas-149-577",
    topics: ["aposentadorias-e-revisoes"],
    officialSources: [
      {
        label: "STJ · Súmula 149",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=149",
      },
      {
        label: "STJ · Súmula 577",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=577",
      },
      {
        label: "Lei de Benefícios (Lei 8.213/1991)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm",
      },
    ],
    area: "previdenciario",
    title: "Aposentadoria do trabalhador rural: como provar o tempo de trabalho no campo",
    excerpt:
      "Só testemunhas não bastam, mas o tempo anterior ao documento mais antigo pode ser reconhecido. Entenda as Súmulas 149 e 577 do STJ.",
    date: "2026-12-24",
    readMinutes: 5,
    type: "Análise",
    references: ["Lei 8.213/1991, art. 55, §3º", "STJ, Súmula 149", "STJ, Súmula 577"],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "A Lei 8.213/1991, no art. 55, §3º, exige início de prova material para comprovar tempo de serviço e não admite prova exclusivamente testemunhal, salvo força maior ou caso fortuito.",
        ],
      },
      {
        heading: "Testemunha sozinha não basta",
        paragraphs: ["O STJ consolidou a regra na Súmula 149:"],
        quote:
          "A prova exclusivamente testemunhal não basta à comprovação da atividade rurícola, para efeito da obtenção de benefício previdenciário.",
      },
      {
        heading: "Mas o documento não precisa cobrir todo o período",
        paragraphs: [
          "A Súmula 577 permite ampliar o período com testemunhas: “É possível reconhecer o tempo de serviço rural anterior ao documento mais antigo apresentado, desde que amparado em convincente prova testemunhal colhida sob o contraditório.”",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: ["Documentos que costumam servir como início de prova material:"],
        bullets: [
          "Notas de venda da produção, contratos de arrendamento ou parceria.",
          "Certidões de casamento, nascimento dos filhos ou alistamento com a profissão de lavrador.",
          "Cadastro no sindicato rural, ITR, CCIR ou declarações do INCRA.",
          "Fichas de posto de saúde ou de matrícula escolar com endereço rural.",
        ],
      },
    ],
  },
  {
    // Publicado por aprovação do Dr. Domingos em 2026-12-24.
    status: "publicado",
    slug: "plano-saude-carencia-urgencia-internacao-sumulas-597-302",
    topics: ["planos-de-saude"],
    officialSources: [
      {
        label: "STJ · Súmula 597",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=597",
      },
      {
        label: "STJ · Súmula 302",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=302",
      },
      {
        label: "STJ · Súmula 608",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=608",
      },
      {
        label: "Lei dos Planos de Saúde (Lei 9.656/1998)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l9656.htm",
      },
    ],
    area: "saude",
    title:
      "Plano de saúde em urgência e internação: carência de 24 horas e internação sem limite de tempo",
    excerpt:
      "O que o STJ diz sobre carência em emergências, limite de dias de internação e aplicação do CDC aos planos de saúde.",
    date: "2026-12-24",
    readMinutes: 5,
    type: "Análise",
    references: [
      "Lei 9.656/1998, arts. 12 e 35-C",
      "STJ, Súmula 608",
      "STJ, Súmula 597",
      "STJ, Súmula 302",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "A Lei 9.656/1998 fixa prazos máximos de carência e torna obrigatória a cobertura dos atendimentos de urgência e emergência. A Súmula 608 do STJ acrescenta que “Aplica-se o Código de Defesa do Consumidor aos contratos de plano de saúde, salvo os administrados por entidades de autogestão.”",
        ],
      },
      {
        heading: "Carência em urgência e emergência",
        paragraphs: [
          "Para o STJ, a carência nessas situações não pode passar de 24 horas da contratação. A Súmula 597 diz:",
        ],
        quote:
          "A cláusula contratual de plano de saúde que prevê carência para utilização dos serviços de assistência médica nas situações de emergência ou de urgência é considerada abusiva se ultrapassado o prazo máximo de 24 horas contado da data da contratação.",
      },
      {
        heading: "Internação sem prazo máximo",
        paragraphs: [
          "A Súmula 302 afasta cláusulas que encerram a internação por tempo: “É abusiva a cláusula contratual de plano de saúde que limita no tempo a internação hospitalar do segurado.”",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: ["Se o plano negar atendimento:"],
        bullets: [
          "Pedir a negativa por escrito, com o número do protocolo.",
          "Guardar o relatório médico que indica a urgência ou a necessidade de continuar internado.",
          "Verificar se o plano é de autogestão, porque nele o CDC não se aplica.",
        ],
      },
    ],
  },
  {
    // Publicado por aprovação do Dr. Domingos em 2026-12-24.
    status: "publicado",
    slug: "negativacao-indevida-dano-moral-sumulas-359-385",
    topics: ["cobranca-e-negativacao"],
    officialSources: [
      {
        label: "STJ · Súmula 359",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=359",
      },
      {
        label: "STJ · Súmula 385",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=385",
      },
      {
        label: "Código de Defesa do Consumidor (Lei 8.078/1990)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm",
      },
    ],
    area: "consumidor",
    title: "Nome negativado sem aviso ou por dívida indevida: quando cabe indenização",
    excerpt:
      "O aviso prévio é obrigação do cadastro, e quem já tinha outra negativação legítima não recebe dano moral. Entenda as Súmulas 359 e 385 do STJ.",
    date: "2026-12-24",
    readMinutes: 5,
    type: "Análise",
    references: [
      "Código de Defesa do Consumidor, art. 43, §2º",
      "STJ, Súmula 359",
      "STJ, Súmula 385",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "O art. 43, §2º, do Código de Defesa do Consumidor exige que a abertura de cadastro, ficha ou registro de dados pessoais seja comunicada por escrito ao consumidor quando não for solicitada por ele.",
        ],
      },
      {
        heading: "Quem deve avisar",
        paragraphs: ["O STJ definiu quem tem esse dever na Súmula 359:"],
        quote:
          "Cabe ao órgão mantenedor do Cadastro de Proteção ao Crédito a notificação do devedor antes de proceder à inscrição.",
      },
      {
        heading: "Negativação anterior afasta o dano moral",
        paragraphs: [
          "Se o consumidor já tinha outra inscrição legítima, a nova anotação irregular não gera indenização, mas pode ser cancelada. É o que diz a Súmula 385: “Da anotação irregular em cadastro de proteção ao crédito, não cabe indenização por dano moral, quando preexistente legítima inscrição, ressalvado o direito ao cancelamento.”",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: ["Antes de qualquer medida, vale:"],
        bullets: [
          "Emitir o relatório completo nos cadastros (Serasa, SPC, Boa Vista) e ver todas as anotações e datas.",
          "Reunir comprovantes de pagamento ou provas de que a dívida não existe.",
          "Guardar o contato com a empresa credora e os protocolos.",
        ],
      },
    ],
  },
  {
    // Publicação automática: conteúdo conferido em fonte oficial (decisão do Dr. Domingos em 2026-12-24).
    status: "publicado",
    slug: "dano-moral-cumulacao-juros-correcao-herdeiros-sumulas-stj",
    topics: ["responsabilidade-civil", "personalidade-e-sucessao"],
    officialSources: [
      {
        label: "STJ · Súmula 37",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=37",
      },
      {
        label: "STJ · Súmula 54",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=54",
      },
      {
        label: "STJ · Súmula 362",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=362",
      },
      {
        label: "STJ · Súmula 642",
        url: "https://processo.stj.jus.br/SCON/sumstj/toc.jsp?sumula=642",
      },
      {
        label: "Planalto · Código Civil",
        url: "https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm",
      },
    ],
    area: "civil",
    title:
      "Indenização por dano moral: o que o STJ já pacificou sobre cumulação, juros, correção e herdeiros",
    excerpt:
      "Dano material e moral podem ser pedidos juntos, os juros contam do evento danoso no ilícito extracontratual e os herdeiros podem seguir com a ação. Veja as súmulas do STJ.",
    date: "2026-12-24",
    readMinutes: 6,
    type: "Análise",
    references: [
      "STJ, Súmula 37",
      "STJ, Súmula 54",
      "STJ, Súmula 362",
      "STJ, Súmula 387",
      "STJ, Súmula 227",
      "STJ, Súmula 642",
    ],
    sections: [
      {
        heading: "Danos diferentes podem ser pedidos juntos",
        paragraphs: [
          "Um mesmo fato pode causar prejuízo financeiro e sofrimento. O STJ admite pedir as duas indenizações no mesmo processo, e também somar o dano estético ao dano moral (Súmula 387: “É lícita a cumulação das indenizações de dano estético e dano moral.”).",
          "A empresa também pode ser indenizada por abalo à sua reputação: “A pessoa jurídica pode sofrer dano moral.” (Súmula 227).",
        ],
        quote:
          "São cumuláveis as indenizações por dano material e dano moral oriundos do mesmo fato.",
      },
      {
        heading: "Juros e correção monetária",
        paragraphs: [
          "Quando não há contrato entre as partes (responsabilidade extracontratual), a Súmula 54 diz: “Os juros moratórios fluem a partir do evento danoso, em caso de responsabilidade extracontratual.”",
          "Já a correção do valor do dano moral começa quando o juiz fixa a indenização. É a Súmula 362: “A correção monetária do valor da indenização do dano moral incide desde a data do arbitramento.”",
        ],
      },
      {
        heading: "Quando a vítima falece",
        paragraphs: [
          "O direito à indenização não se perde com a morte do titular. A Súmula 642 é expressa:",
        ],
        quote:
          "O direito à indenização por danos morais transmite-se com o falecimento do titular, possuindo os herdeiros da vítima legitimidade ativa para ajuizar ou prosseguir a ação indenizatória.",
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "As súmulas resolvem pontos de cálculo e de legitimidade, mas o valor da indenização depende das provas de cada caso. Também é preciso observar o prazo de prescrição, explicado na [análise sobre os prazos de três e dez anos](/blog/artigo/prescricao-responsabilidade-contratual-extracontratual).",
        ],
        bullets: [
          "Separar no pedido o que é dano material, dano moral e dano estético.",
          "Guardar a data do fato: ela pode marcar o início dos juros.",
          "Se a vítima faleceu, reunir os documentos dos herdeiros para propor ou continuar a ação.",
        ],
      },
    ],
  },
  {
    // Publicação automática: conteúdo conferido em fonte oficial (decisão do Dr. Domingos em 2026-12-24).
    status: "publicado",
    slug: "negociado-sobre-legislado-tema-1046-stf",
    topics: ["negociacao-coletiva"],
    officialSources: [
      {
        label: "STF · ARE 1.121.633 (Tema 1.046)",
        url: "https://portal.stf.jus.br/jurisprudencia/obterInteiroTeor.asp?idDocumento=767270315",
      },
      {
        label: "STF · Rcl 95.060 AgR (folga aos domingos, 01/12/2026)",
        url: "https://portal.stf.jus.br/jurisprudencia/obterInteiroTeor.asp?idDocumento=803365876",
      },
      {
        label: "STF · Rcl 96.209 AgR (jornada no telemarketing, 05/10/2026)",
        url: "https://portal.stf.jus.br/jurisprudencia/obterInteiroTeor.asp?idDocumento=801732281",
      },
      {
        label: "STF · Rcl 85.349 AgR (jornada no telemarketing, 25/02/2026)",
        url: "https://portal.stf.jus.br/jurisprudencia/obterInteiroTeor.asp?idDocumento=795200859",
      },
      {
        label: "TST · Tema 316 dos recursos repetitivos",
        url: "https://www.tst.jus.br/documents/d/guest/irr316-pdf",
      },
      {
        label: "STF · ADPF 381",
        url: "https://portal.stf.jus.br/jurisprudencia/obterInteiroTeor.asp?idDocumento=767270491",
      },
      {
        label: "Planalto · CLT (arts. 611-A e 611-B)",
        url: "https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm",
      },
      {
        label: "Planalto · Lei 13.467/2017 (Reforma Trabalhista)",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2017/lei/l13467.htm",
      },
    ],
    area: "trabalhista",
    title:
      "Negociado sobre o legislado: o que a convenção coletiva pode mudar, segundo o Tema 1.046 do STF",
    excerpt:
      "O STF validou acordos e convenções que limitam direitos trabalhistas, desde que respeitados os direitos absolutamente indisponíveis. Entenda o alcance, os limites e as decisões de 2026.",
    date: "2026-12-24",
    revisions: [
      {
        date: "2026-12-26",
        summary:
          "Incluídos o trânsito em julgado do Tema 1.046, as decisões do STF de 2026 sobre jornada no telemarketing e folga aos domingos e o Tema 316 do TST.",
        source: {
          label: "STF · Rcl 95.060 AgR",
          url: "https://portal.stf.jus.br/jurisprudencia/obterInteiroTeor.asp?idDocumento=803365876",
        },
      },
    ],
    readMinutes: 8,
    type: "Análise",
    references: [
      "CLT, arts. 611-A e 611-B (Lei 13.467/2017)",
      "STF, ARE 1.121.633 (Tema 1.046, 2022)",
      "STF, ADPF 381 (2022)",
      "STF, Rcl 85.349 AgR (2ª Turma, j. 25/02/2026)",
      "STF, Rcl 96.209 AgR (1ª Turma, j. 05/10/2026)",
      "STF, Rcl 95.060 AgR (2ª Turma, j. 01/12/2026)",
      "TST, Tema 316 dos recursos repetitivos (RR 0001026-90.2018.5.10.0004)",
      "STF, Súmula Vinculante 40",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "A Reforma Trabalhista (Lei 13.467/2017) incluiu na CLT o art. 611-A, que lista temas em que a convenção ou o acordo coletivo prevalece sobre a lei, e o art. 611-B, que lista o que não pode ser suprimido ou reduzido por negociação coletiva.",
        ],
      },
      {
        heading: "A tese do STF",
        paragraphs: [
          "Em 2 de junho de 2022, no ARE 1.121.633, o Plenário fixou por unanimidade a tese do Tema 1.046 da repercussão geral (no mérito, ficaram vencidos os Ministros Edson Fachin e Rosa Weber). O processo transitou em julgado em 09/05/2023, e a tese é esta:",
        ],
        quote:
          "São constitucionais os acordos e as convenções coletivos que, ao considerarem a adequação setorial negociada, pactuam limitações ou afastamentos de direitos trabalhistas, independentemente da explicitação especificada de vantagens compensatórias, desde que respeitados os direitos absolutamente indisponíveis.",
      },
      {
        heading: "Como o STF aplicou a tese em 2026",
        paragraphs: [
          "Jornada no telemarketing: na Rcl 85.349 AgR (Segunda Turma, 25/02/2026, unânime) e na Rcl 96.209 AgR (Primeira Turma, 05/10/2026, unânime), o STF entendeu que a jornada especial de seis horas não podia ser tratada como direito absolutamente indisponível para afastar a norma coletiva, porque a própria Constituição (art. 7º, XIII e XIV) admite negociar a jornada. A Segunda Turma registrou que “Nem toda norma relacionada à saúde, higiene e segurança do trabalho possui caráter absoluto de indisponibilidade”.",
          "Folga aos domingos: na Rcl 95.060 AgR (Segunda Turma, 01/12/2026), o STF manteve a validade de cláusula de convenção coletiva que previa uma folga dominical por mês para trabalhadores de ambos os sexos, apesar da regra do art. 386 da CLT para as mulheres.",
          "São decisões de Turma em casos concretos. Elas mostram a direção do Tribunal, mas não são uma lista fechada do que pode ser negociado.",
        ],
      },
      {
        heading: "O TST: Tema 316",
        paragraphs: [
          "Em acórdão publicado em 09/11/2026, o Pleno do TST aplicou o Tema 1.046 ao divisor usado no cálculo das horas extras, em precedente vinculante para a Justiça do Trabalho:",
        ],
        quote:
          "É válida a negociação coletiva que fixa o divisor 220 para empregados com jornada de trabalho de 40 (quarenta) horas semanais, conforme o entendimento vinculante fixado no Tema nº 1.046 da Tabela de Repercussão Geral do Supremo Tribunal Federal.",
      },
      {
        heading: "Os limites",
        paragraphs: [
          "A tese não autoriza qualquer cláusula. O limite são os direitos absolutamente indisponíveis, e o próprio STF já aplicou essa fronteira: na ADPF 381, julgada em 2022, considerou inadmissível afastar por negociação coletiva o controle do horário de trabalho de motoristas profissionais empregados no período anterior à Lei 12.619/2012.",
          "No campo sindical, a Súmula Vinculante 40 continua valendo: “A contribuição confederativa de que trata o art. 8º, IV, da Constituição Federal, só é exigível dos filiados ao sindicato respectivo.”",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "Para empresas e trabalhadores, a norma coletiva ganhou força, mas cada cláusula precisa ser lida à luz dos arts. 611-A e 611-B da CLT.",
        ],
        bullets: [
          "Conferir a convenção ou o acordo coletivo vigente da categoria e o período de validade.",
          "Verificar se a cláusula trata de tema permitido (art. 611-A) ou proibido (art. 611-B).",
          "Guardar recibos, controles de jornada e comunicações do sindicato.",
        ],
      },
    ],
  },
  {
    // Conteúdo conferido no site oficial do STJ em 2026-12-27.
    status: "publicado",
    slug: "cobranca-indevida-devolucao-em-dobro-tema-929",
    topics: ["cobranca-e-negativacao"],
    officialSources: [
      {
        label: "STJ · Tema 929 dos repetitivos",
        url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&cod_tema_inicial=929&cod_tema_final=929",
      },
      {
        label: "STJ · Informativo de Jurisprudência 911",
        url: "https://processo.stj.jus.br/jurisprudencia/externo/informativo/?livre=@CNOT=022988",
      },
      {
        label: "Código de Defesa do Consumidor (Lei 8.078/1990)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm",
      },
    ],
    area: "consumidor",
    title: "Cobrança indevida: quando a devolução é em dobro, segundo o Tema 929 do STJ",
    excerpt:
      "A Corte Especial decidiu, em 2026, que o consumidor não precisa provar a intenção do fornecedor. Entenda a tese, quem tem de provar o quê e quando a devolução é simples.",
    date: "2026-12-27",
    readMinutes: 5,
    type: "Análise",
    references: [
      "Código de Defesa do Consumidor, art. 42, parágrafo único",
      "STJ, Tema 929 (REsp 1.963.770, Corte Especial, j. 15/09/2026)",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "O art. 42, parágrafo único, do Código de Defesa do Consumidor prevê a devolução em dobro do que foi pago em excesso por cobrança indevida, com correção monetária e juros legais, salvo engano justificável do fornecedor.",
          "Por anos se discutiu se o consumidor precisava provar a má-fé de quem cobrou. Em 15/09/2026, a Corte Especial do STJ respondeu em recurso repetitivo, no Tema 929.",
        ],
      },
      {
        heading: "O que o STJ decidiu",
        paragraphs: [
          "A primeira parte da tese afasta a necessidade de provar a intenção do fornecedor:",
        ],
        quote:
          "A restituição em dobro do indébito (art. 42, parágrafo único, do CDC) independe da natureza do elemento volitivo do fornecedor que realizou a cobrança indevida, sendo cabível quando a referida cobrança consubstanciar conduta contrária à boa-fé objetiva.",
      },
      {
        heading: "Quem prova o quê",
        paragraphs: [
          "A tese também distribui as provas. Se o consumidor apontou a irregularidade, mesmo de modo informal, e o fornecedor se omitiu ou se recusou a corrigir, isso já é “indício suficiente para embasar a pretensão de repetição em dobro”.",
          "Do outro lado, cabe ao fornecedor demonstrar, na contestação ou durante a produção de provas, que não agiu “de forma desleal ou descuidada”.",
        ],
      },
      {
        heading: "Quando a devolução em dobro não se aplica",
        paragraphs: [
          "A tese prevê duas situações de engano justificável: quando havia divergência na jurisprudência sobre o objeto da cobrança e quando a cláusula do contrato em que ela se baseava só depois foi declarada nula. Nesses casos, não há a sanção da devolução em dobro.",
          "O caso julgado tratava de descontos no benefício de um aposentado por empréstimo consignado que ele não havia contratado e cujo valor não recebeu. O STJ aplicou a devolução em dobro.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "O acórdão foi publicado em 03/11/2026 e, em 27/12/2026, a página oficial do tema ainda não registrava o trânsito em julgado. Para quem identifica uma cobrança indevida, ajuda reunir:",
        ],
        bullets: [
          "Faturas, extratos ou contracheques que mostrem a cobrança e o pagamento.",
          "O contrato, se houver, e a oferta que foi aceita.",
          "Protocolos, mensagens e e-mails em que a cobrança foi contestada, com as datas.",
          "A resposta do fornecedor ou o registro de que ele não respondeu.",
        ],
      },
    ],
  },
  {
    // Conteúdo conferido no site oficial do STJ em 2026-12-27.
    status: "publicado",
    slug: "execucao-fiscal-devedor-falecido-espolio-tema-1393",
    topics: ["execucao-fiscal", "defesas-na-execucao-fiscal"],
    officialSources: [
      {
        label: "STJ · Tema 1393 dos repetitivos",
        url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&cod_tema_inicial=1393&cod_tema_final=1393",
      },
      {
        label: "STJ · Informativo de Jurisprudência 912",
        url: "https://processo.stj.jus.br/jurisprudencia/externo/informativo/?livre=@CNOT=022729",
      },
      {
        label: "Lei de Execução Fiscal (Lei 6.830/1980)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l6830.htm",
      },
      {
        label: "Código Tributário Nacional (Lei 5.172/1966)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l5172compilado.htm",
      },
    ],
    area: "execucoes-fiscais",
    title:
      "Execução fiscal contra pessoa falecida: quando a cobrança pode seguir contra o espólio ou os herdeiros",
    excerpt:
      "No Tema 1393, o STJ fixou que o redirecionamento só é possível se o devedor morreu depois de citado no processo. Entenda o motivo e o que conferir nas datas.",
    date: "2026-12-27",
    readMinutes: 5,
    type: "Análise",
    references: [
      "Lei 6.830/1980, art. 2º, §§ 5º, 6º e 8º",
      "CTN, art. 142",
      "STJ, Tema 1393 (REsp 2.237.254 e REsp 2.227.141, j. 20/08/2026)",
      "STJ, Súmula 392",
    ],
    sections: [
      {
        heading: "A questão",
        paragraphs: [
          "É comum a Fazenda ajuizar a execução fiscal e só depois descobrir que o devedor morreu. A dúvida era se o processo poderia continuar contra o espólio ou os herdeiros quando a morte ocorreu antes da citação.",
        ],
      },
      {
        heading: "O que o STJ decidiu",
        paragraphs: [
          "Em 20/08/2026, a Primeira Seção do STJ julgou o tema em recurso repetitivo e fixou a tese:",
        ],
        quote:
          "O redirecionamento da execução fiscal contra o espólio ou os sucessores só é admitido quando o falecimento do contribuinte ocorrer depois de ele ter sido devidamente citado nos respectivos autos.",
      },
      {
        heading: "Por que a citação é o marco",
        paragraphs: [
          "A execução fiscal se apoia em um título que a própria Fazenda constitui, a certidão de dívida ativa (CDA). Por isso, segundo o STJ, a identificação correta do devedor é requisito da inscrição e do título, e não pode ser corrigida no meio do processo.",
          "Essa lógica acompanha a Súmula 392, que permite substituir a certidão para corrigir erro material ou formal, “vedada a modificação do sujeito passivo da execução”. Se a pessoa morreu antes da citação, o STJ entende que a execução deve ser extinta.",
        ],
      },
      {
        heading: "O que a decisão não diz",
        paragraphs: [
          "A tese trata do processo de execução, e não do perdão da dívida. A extinção da execução não impede, por si só, que a Fazenda faça nova cobrança contra quem responde pelo débito, respeitados os prazos legais e os limites da herança.",
          "A tese é de observância obrigatória pelos juízes e tribunais, e a decisão transitou em julgado em 23/10/2026.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: ["A análise depende da comparação entre as datas. Vale reunir:"],
        bullets: [
          "Certidão de óbito.",
          "Cópia da execução fiscal, com a data do ajuizamento e a da citação, se houve.",
          "A certidão de dívida ativa, para ver em nome de quem a dívida foi inscrita e quando.",
          "Documentos do inventário ou da partilha.",
        ],
      },
    ],
  },
  {
    // Conteúdo conferido no site oficial do STJ em 2026-12-27.
    status: "publicado",
    slug: "revisao-beneficio-inss-prazo-dez-anos-tema-1370",
    topics: ["aposentadorias-e-revisoes"],
    officialSources: [
      {
        label: "STJ · Tema 1370 dos repetitivos",
        url: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&cod_tema_inicial=1370&cod_tema_final=1370",
      },
      {
        label: "STJ · Informativo de Jurisprudência 914",
        url: "https://processo.stj.jus.br/jurisprudencia/externo/informativo/?livre=@CNOT=023247",
      },
      {
        label: "Lei de Benefícios (Lei 8.213/1991)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm",
      },
    ],
    area: "previdenciario",
    title:
      "Revisão de benefício do INSS: o prazo é de 10 anos e o pedido administrativo não o renova",
    excerpt:
      "O STJ decidiu, no Tema 1370, que o prazo para revisar a concessão do benefício é único. Veja de quando ele conta e o que fica fora dele.",
    date: "2026-12-27",
    readMinutes: 5,
    type: "Análise",
    references: [
      "Lei 8.213/1991, art. 103",
      "Código Civil, art. 207",
      "STJ, Tema 1370 (REsp 2.205.049, REsp 2.178.138 e REsp 2.225.369, j. 03/12/2026)",
      "STF, Tema 313 (RE 626.489)",
      "STF, ADI 6.096",
    ],
    sections: [
      {
        heading: "A questão",
        paragraphs: [
          "Quem recebe benefício do INSS e percebe erro no cálculo ou na concessão pode pedir a revisão. O art. 103 da Lei 8.213/1991 dá prazo de 10 anos para isso. A dúvida era se o pedido de revisão feito no próprio INSS abria um novo prazo de 10 anos.",
        ],
      },
      {
        heading: "O que o STJ decidiu",
        paragraphs: [
          "Em 03/12/2026, a Primeira Seção respondeu que não, por maioria, em recurso repetitivo. A segunda parte da tese diz:",
        ],
        quote:
          "O prazo decadencial para revisão do ato de concessão de benefício previdenciário é único, de 10 anos, contado do dia primeiro do mês seguinte ao do recebimento da primeira prestação, e não se suspende, não se interrompe, nem se renova pela formulação de pedido de revisão na via administrativa.",
      },
      {
        heading: "O que fica fora desse prazo",
        paragraphs: [
          "Segundo o STJ, a decadência atinge só o direito de revisar o ato de concessão. Ela não alcança o direito de pedir um benefício que nunca foi concedido.",
          "O tribunal chegou a essa conclusão porque o STF, na ADI 6.096, declarou inconstitucional a mudança feita pela Lei 13.846/2019, que estendia o prazo aos casos de indeferimento, cancelamento ou cessação. Com isso, voltou a valer a redação de 2004.",
          "Já a cobrança de parcelas vencidas segue outra regra, a prescrição de cinco anos.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "Esperar a resposta do INSS não interrompe o prazo para ir à Justiça. O acórdão foi publicado em 18/12/2026 e, em 27/12/2026, a página oficial do tema ainda não registrava o trânsito em julgado. Para saber se ainda há prazo, vale conferir:",
        ],
        bullets: [
          "A carta de concessão, com a data de início do benefício.",
          "O extrato que mostra a data do primeiro pagamento, porque é dela que se conta o prazo.",
          "O cadastro de contribuições (CNIS) e os documentos de períodos que ficaram de fora.",
          "Cópia do pedido de revisão já feito ao INSS, se houver, e da resposta.",
        ],
      },
    ],
  },
  {
    // Conteúdo conferido no Planalto e no Ministério da Fazenda em 2026-12-28.
    status: "publicado",
    slug: "composicao-dividas-rurais-lei-15577-2026",
    topics: ["renegociacao-dividas-rurais", "credito-e-cpr"],
    officialSources: [
      {
        label: "Planalto · Lei 15.577/2026",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15577.htm",
      },
      {
        label: "Ministério da Fazenda · Nota do CMN de 17/12/2026 (Resolução CMN 5.360)",
        url: "https://www.gov.br/fazenda/pt-br/canais_atendimento/imprensa/notas-do-cmn/2026/dezembro/cmn-autoriza-instituicoes-financeiras-a-contratar-linha-de-credito-para-compor-dividas-para-liquidacao-amortizacao-de-operacoes-de-credito-rural",
      },
      {
        label: "Banco Central · Resolução CMN 5.360/2026",
        url: "https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=Resolu%C3%A7%C3%A3o%20CMN&numero=5360",
      },
    ],
    area: "agronegocio",
    title: "Dívidas rurais: quem pode usar as linhas da Lei 15.577/2026 e até quando",
    excerpt:
      "A lei autoriza linhas de crédito para quitar ou reduzir dívidas de produtores que perderam renda em duas ou mais safras. Veja requisitos, limites, juros e o prazo de 16/04/2027.",
    date: "2026-12-28",
    readMinutes: 6,
    type: "Análise",
    references: [
      "Lei 15.577/2026, arts. 1º a 6º e 9º",
      "Resolução CMN 5.360/2026",
      "Lei 8.929/1994 (Cédula de Produto Rural)",
    ],
    sections: [
      {
        heading: "O que a lei criou",
        paragraphs: [
          "A Lei 15.577, de 7 de dezembro de 2026, resultou da conversão da Medida Provisória 1.376/2026. Ela autoriza linhas de crédito rural para compor dívidas: o produtor contrata uma operação nova e usa o valor para liquidar ou amortizar as antigas.",
          "Em 17/12/2026, o Conselho Monetário Nacional aprovou a Resolução CMN 5.360, que adaptou as regras à lei. Segundo a nota do Ministério da Fazenda, o prazo para contratar vai até 16/04/2027.",
        ],
      },
      {
        heading: "Quem pode pedir",
        paragraphs: [
          "O art. 1º, §1º, alcança produtores rurais e cooperativas de produção agropecuária que tenham registrado, entre 2019 e 2025, perdas em duas ou mais safras, com redução de pelo menos 30% da renda bruta agropecuária esperada. A causa pode ser evento climático extremo ou queda dos preços de comercialização.",
          "Nas áreas de atuação da Sudam, da Sudene e da Sudeco, que incluem o Centro-Oeste, o percentual mínimo cai para 25% (art. 1º, §13).",
          "A perda precisa ser comprovada por laudo de profissional habilitado. Para micro, mini, pequenos e médios produtores e para operações do Pronaf ou do Pronamp, a lei aceita laudo técnico coletivo, desde que ele identifique a área, a safra, a atividade, o evento e o grau de perda.",
        ],
      },
      {
        heading: "Quais dívidas entram",
        paragraphs: [
          "Ficam fora as operações já encaminhadas para a dívida ativa da União. Em resumo, e com as condições detalhadas no art. 1º, a lei abrange:",
        ],
        bullets: [
          "Custeio, comercialização e industrialização em dia na data da contratação, inclusive CPR com liquidação financeira.",
          "Custeio, comercialização e industrialização contratados até 31/12/2025, com atraso iniciado a partir de 01/01/2021 e ainda existente em 31/10/2026.",
          "Parcelas de investimento vencidas ou a vencer entre 01/01/2021 e 31/12/2026, de operações contratadas até 31/12/2025.",
          "Capital de giro rural contratado até 31/12/2025, em dia ou com atraso nas mesmas datas.",
        ],
      },
      {
        heading: "Limites, juros e prazo",
        paragraphs: [
          "Na regra geral, os limites por mutuário são de R$ 400 mil no Pronaf, R$ 2 milhões no Pronamp e R$ 4 milhões para os demais produtores. Os juros são de 6%, 9% e 12% ao ano, nessa ordem. O pagamento pode ser feito em até 8 anos, com a primeira parcela do principal 2 anos após a contratação e juros pagos durante a carência.",
          "Há condições específicas para quem teve perdas em três ou mais safras, causadas por eventos climáticos extremos, com redução de pelo menos 40% da renda (35% nas áreas de Sudam, Sudene e Sudeco). Nesse caso, os juros são de 5%, 8% e 11% ao ano, e o prazo chega a 10 anos.",
          "Para valores acima dos limites, o art. 2º autoriza outra linha, com juros livremente negociados entre as partes.",
        ],
      },
      {
        heading: "O banco é obrigado a contratar?",
        paragraphs: [
          "A lei autoriza as linhas, mas não garante a aprovação de todo pedido. O risco da operação é da instituição financeira, e o art. 5º diz que a contratação “observará as políticas internas da instituição financeira concedente”. O mesmo artigo assegura a possibilidade de rever as garantias, para reduzir o excesso ou para ampliá-las quando forem insuficientes.",
          "O art. 3º traz uma proteção importante: usar essas linhas não impede novas operações de crédito rural nem é motivo para registrar o produtor em cadastros restritivos.",
          "Essa composição é diferente do alongamento previsto em lei, de que trata a Súmula 298 do STJ, explicada na [análise sobre o alongamento da dívida rural](/blog/artigo/alongamento-divida-rural-capitalizacao-sumulas-298-93).",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "O prazo é curto e o laudo é a peça central. O art. 9º prevê perda do benefício, devolução dos valores e impedimento de contratar crédito rural subvencionado por até 5 anos para quem usar documento falso de propósito. Antes de ir ao banco, vale reunir:",
        ],
        bullets: [
          "Contratos, cédulas e aditivos, com a data de contratação e a data de início do atraso.",
          "O laudo de perdas, individual ou coletivo, com as safras e os percentuais.",
          "Notas fiscais e registros de produção que confirmem a renda esperada e a obtida.",
          "O pedido feito ao banco por escrito e a resposta, inclusive se houver recusa.",
        ],
      },
    ],
  },
  {
    // Conteúdo conferido no Planalto em 2026-12-28.
    status: "publicado",
    slug: "licenca-paternidade-10-dias-2027-lei-15371",
    officialSources: [
      {
        label: "Planalto · Lei 15.371/2026",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15371.htm",
      },
      {
        label: "Planalto · Decreto 13.213/2026",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13213.htm",
      },
      {
        label: "Planalto · CLT",
        url: "https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm",
      },
    ],
    area: "trabalhista",
    title: "Licença-paternidade passa a 10 dias em janeiro de 2027: o que muda",
    excerpt:
      "A Lei 15.371/2026 aumenta a licença aos poucos, até 20 dias, cria o salário-paternidade e protege o emprego do pai. Veja prazos, avisos e quem paga.",
    date: "2026-12-28",
    readMinutes: 6,
    type: "Análise",
    references: [
      "Constituição Federal, art. 7º, XIX",
      "Lei 15.371/2026",
      "Decreto 13.213/2026",
      "CLT, arts. 134, 392, 392-D e 473",
      "Lei 11.770/2008 (Programa Empresa Cidadã)",
    ],
    sections: [
      {
        heading: "Fundamentação legal",
        paragraphs: [
          "A Constituição garante a licença-paternidade “nos termos fixados em lei” (art. 7º, XIX). Até essa lei chegar, valia o prazo provisório de 5 dias do Ato das Disposições Constitucionais Transitórias.",
          "A Lei 15.371, de 31 de março de 2026, regulou o direito e entra em vigor em 1º de janeiro de 2027. O Decreto 13.213, de 23 de dezembro de 2026, detalhou o pagamento e as situações especiais, com vigência na mesma data.",
        ],
      },
      {
        heading: "Quantos dias",
        paragraphs: ["O aumento é gradual (art. 11 da lei):"],
        bullets: [
          "10 dias, a partir de 1º de janeiro de 2027.",
          "15 dias, a partir de 1º de janeiro de 2028.",
          "20 dias, a partir de 1º de janeiro de 2029, se for cumprida a meta fiscal indicada na lei. Sem isso, essa etapa é adiada.",
          "Acréscimo de um terço no nascimento ou na adoção de criança ou adolescente com deficiência.",
        ],
      },
      {
        heading: "Situações que mudam o prazo",
        paragraphs: [
          "Se a mãe ou o recém-nascido ficar internado por motivo ligado ao parto, a licença é prorrogada pelo tempo da internação e o prazo volta a correr depois da alta do último dos dois.",
          "Quando não há mãe no registro de nascimento, ou quando a adoção é feita só pelo pai, a licença-paternidade equivale à licença-maternidade, inclusive na duração (CLT, art. 392-D).",
          "Nas empresas que participam do Programa Empresa Cidadã, a licença pode ser prorrogada por mais 15 dias, além do período obrigatório.",
        ],
      },
      {
        heading: "Aviso ao empregador e proteção do emprego",
        paragraphs: [
          "O empregado deve comunicar o período previsto com pelo menos 30 dias de antecedência, com atestado médico da data provável do parto ou certidão da Vara da Infância e da Juventude. No parto antecipado, o afastamento é imediato e o aviso é feito assim que possível.",
          "Durante a licença, o pai não pode exercer atividade remunerada. A lei também permite emendar as férias com a licença, se o pedido for feito com 30 dias de antecedência.",
          "Sobre a dispensa, o art. 4º diz:",
        ],
        quote:
          "É vedada a dispensa arbitrária ou sem justa causa do empregado no período entre o início do gozo da licença-paternidade até o prazo de 1 (um) mês após o término da licença.",
      },
      {
        heading: "Quem paga",
        paragraphs: [
          "O empregado recebe a remuneração integral. A empresa paga e depois é reembolsada, na forma do regulamento.",
          "O INSS paga diretamente aos demais segurados, como o empregado doméstico, o trabalhador avulso, o empregado de MEI, o contribuinte individual e o segurado especial. O desempregado que mantém a qualidade de segurado também pode ter direito.",
          "O pagamento depende do afastamento do trabalho e da apresentação da certidão de nascimento, do termo de adoção ou do termo de guarda. A licença e o benefício podem ser negados, suspensos ou encerrados em casos de violência doméstica ou familiar ou de abandono material praticados pelo pai.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "A lei não traz regra específica para a licença que começou em 2026 e continua em 2027, e esse ponto pode gerar dúvida. Para organizar a mudança, vale:",
        ],
        bullets: [
          "Empregado: avisar por escrito, guardar o protocolo e entregar a certidão de nascimento depois do parto.",
          "Empresa: ajustar a folha, os modelos de comunicação e o controle do período de proteção contra a dispensa.",
          "Ambos: conferir se a convenção coletiva da categoria prevê prazo maior.",
        ],
      },
    ],
  },
  {
    // Conteúdo conferido no Planalto em 2026-12-28.
    status: "publicado",
    slug: "itr-calamidade-publica-grau-de-utilizacao-lei-15574",
    topics: ["regularizacao-fundiaria"],
    officialSources: [
      {
        label: "Planalto · Lei 15.574/2026",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15574.htm",
      },
      {
        label: "Planalto · Lei do ITR (Lei 9.393/1996)",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l9393.htm",
      },
    ],
    area: "agrario",
    title: "ITR e calamidade pública: quando a terra sem produção conta como utilizada",
    excerpt:
      "A Lei 15.574/2026 deu nova redação à regra que protege, no cálculo do ITR, o imóvel rural atingido por calamidade com perda de safra ou de pastagem. Entenda o efeito na alíquota.",
    date: "2026-12-28",
    readMinutes: 5,
    type: "Análise",
    references: ["Lei 9.393/1996, arts. 1º, 10 e 11 e tabela de alíquotas", "Lei 15.574/2026"],
    sections: [
      {
        heading: "Por que o uso da terra muda o imposto",
        paragraphs: [
          "O Imposto sobre a Propriedade Territorial Rural (ITR) é calculado sobre o valor da terra nua tributável. A alíquota depende de dois fatores: a área total do imóvel e o grau de utilização, que é a relação entre a área efetivamente utilizada e a área aproveitável (Lei 9.393/1996, arts. 10 e 11).",
          "Quanto menor o uso, maior a alíquota. Em um imóvel com mais de 1.000 e até 5.000 hectares, por exemplo, ela é de 0,30% quando o grau de utilização passa de 80% e de 8,60% quando ele é de até 30%.",
        ],
      },
      {
        heading: "O que diz a nova redação",
        paragraphs: [
          "Uma seca ou enchente pode derrubar a produção sem culpa do produtor. Por isso, a lei já considerava como efetivamente utilizada a área atingida por calamidade pública. A Lei 15.574, de 7 de dezembro de 2026, reescreveu essa regra (art. 10, §6º, I) e ligou o decreto de calamidade ao ano anterior ao do imposto. Passam a contar como utilizados os imóveis:",
        ],
        quote:
          "comprovadamente situados em área de ocorrência de calamidade pública, da qual resulte frustração de safras ou destruição de pastagens, decretada pelo Poder Público no ano anterior ao de ocorrência do fato gerador do ITR",
      },
      {
        heading: "Como contar o ano",
        paragraphs: [
          "O fato gerador do ITR ocorre em 1º de janeiro de cada ano (art. 1º). Assim, para o ITR de 2027, importa a calamidade decretada em 2026.",
        ],
      },
      {
        heading: "Pontos de atenção",
        paragraphs: [
          "A lei exige três elementos: o imóvel dentro da área atingida, o decreto de calamidade pública e a perda de safra ou de pastagem. O decreto, sozinho, pode não bastar se não houver prova do prejuízo na região.",
          "O texto fala em calamidade pública. Municípios também decretam situação de emergência, que é figura diferente, e a lei não a menciona. Se o decreto for só de emergência, a aplicação da regra pode ser questionada pela fiscalização.",
          "A regra trata do grau de utilização. Ela não isenta o imóvel do ITR nem dispensa a entrega da declaração.",
        ],
      },
      {
        heading: "Consequências práticas",
        paragraphs: [
          "Como o contribuinte apura e declara o imposto, sujeito a conferência posterior, os documentos precisam estar prontos antes de uma eventual fiscalização:",
        ],
        bullets: [
          "Cópia do decreto de calamidade, com a data e a área abrangida.",
          "Matrícula, CCIR e mapa que mostrem a localização do imóvel na área atingida.",
          "Laudo agronômico, fotografias datadas e notas fiscais que demonstrem a perda.",
          "Cópia da declaração do ITR e do cálculo do grau de utilização.",
        ],
      },
    ],
  },
];

export const draftArticles = [...articles].sort((a, b) => b.date.localeCompare(a.date));
export const sortedArticles = [...articles].sort((a, b) => b.date.localeCompare(a.date));
export const lastUpdate = sortedArticles[0]?.date ?? "2026-11-06";

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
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
