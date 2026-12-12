import { getArea, type Article } from './content';

export type Topic = { slug: string; area: string; name: string; terms: string[] };
export const topics: Topic[] = [
  {slug:'tributos-e-creditos',area:'tributario',name:'Tributos e recuperação de créditos',terms:['icms','pis','cofins','crédito tributário','tributos']},
  {slug:'execucao-fiscal',area:'tributario',name:'Execução fiscal',terms:['execução fiscal','dívida ativa','tributário']},
  {slug:'propriedade-rural',area:'agrario',name:'Propriedade e função social',terms:['propriedade rural','função social','desapropriação']},
  {slug:'arrendamento-e-parceria',area:'agrario',name:'Arrendamento e parceria rural',terms:['arrendamento','parceria rural']},
  {slug:'credito-e-cpr',area:'agronegocio',name:'Crédito rural e CPR',terms:['cpr','crédito rural','barter']},
  {slug:'recuperacao-produtor-rural',area:'agronegocio',name:'Recuperação judicial do produtor',terms:['recuperação judicial','produtor rural']},
  {slug:'aposentadorias-e-revisoes',area:'previdenciario',name:'Aposentadorias e revisões',terms:['aposentadoria','revisão','cnis']},
  {slug:'beneficios-e-bpc',area:'previdenciario',name:'Benefícios por incapacidade e BPC',terms:['incapacidade','bpc','loas']},
  {slug:'terceirizacao',area:'trabalhista',name:'Terceirização e responsabilidade',terms:['terceirização','subsidiária','tomador']},
  {slug:'emprego-e-rescisao',area:'trabalhista',name:'Emprego e verbas rescisórias',terms:['rescisão','verbas rescisórias','vínculo de emprego']},
  {slug:'contratos-e-responsabilidade',area:'civil',name:'Contratos e responsabilidade civil',terms:['contratual','responsabilidade civil','indenização']},
  {slug:'posse-e-propriedade',area:'civil',name:'Posse e propriedade',terms:['posse','usucapião','propriedade']},
  {slug:'contratos-bancarios',area:'consumidor',name:'Contratos bancários',terms:['bancário','banco','instituições financeiras','juros']},
  {slug:'produtos-e-servicos',area:'consumidor',name:'Produtos e serviços',terms:['produto','serviço','vício']},
  {slug:'planos-de-saude',area:'saude',name:'Planos de saúde e rol da ANS',terms:['plano de saúde','operadora','rol da ans','cobertura']},
  {slug:'responsabilidade-na-saude',area:'saude',name:'Responsabilidade civil e ética na saúde',terms:['erro médico','responsabilidade médica','prontuário','conselho de medicina']},
];
export function normalizeSearch(value: string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); }
function articleText(a: Article) {
  return normalizeSearch([a.title,a.excerpt,getArea(a.area)?.name,...a.references,...a.sections.flatMap(s=>[s.heading,...s.paragraphs,s.quote??'',...(s.bullets??[])]),...(a.officialSources??[]).map(s=>s.label)].join(' '));
}
export function searchLibrary(articles: Article[], filters: {query?: string; area?: string; topic?: string; kind?: string}) {
  const words=normalizeSearch(filters.query??'').trim().split(/\s+/).filter(Boolean);
  const topic=topics.find(t=>t.slug===filters.topic);
  return articles.filter(a=>{
    if(filters.area && a.area!==filters.area) return false;
    if(filters.kind && a.type!==filters.kind) return false;
    const text=articleText(a);
    if(topic && (a.area!==topic.area || !topic.terms.some(term=>text.includes(normalizeSearch(term))))) return false;
    return words.every(word=>text.includes(word));
  });
}