import { describe, expect, it } from 'vitest';
import { articles } from '@/lib/content';
import { searchLibrary, topics } from '@/lib/library-search';
describe('Published library search',()=>{
  it('searches without accents across legal content',()=>expect(searchLibrary(articles,{query:'funcao social'}).map(a=>a.area)).toEqual(['agrario']));
  it('combines area and publication filters',()=>expect(searchLibrary(articles,{area:'tributario',kind:'Tese'}).map(a=>a.slug)).toEqual(['exclusao-icms-base-pis-cofins-tema-69']));
  it('selects the rural recovery subarea only within agribusiness',()=>expect(searchLibrary(articles,{topic:'recuperacao-produtor-rural'}).map(a=>a.area)).toEqual(['agronegocio']));
  it('does not substitute suggestions for an empty approved library',()=>expect(searchLibrary([],{query:'ICMS'})).toEqual([]));
  it('covers all eight areas with subareas',()=>expect([...new Set(topics.map(t=>t.area))].sort()).toEqual(['agrario','agronegocio','civil','consumidor','previdenciario','saude','trabalhista','tributario']));
});