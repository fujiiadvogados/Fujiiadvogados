import { describe, expect, it } from 'vitest';
import { areas, articles, visibleArticles } from '@/lib/content';
import { validArticleSlugs } from '@/lib/legal-query';
describe('Library coverage', () => {
  for (const slug of ['tributario','agrario','agronegocio','bancario','previdenciario','saude']) {
    it(`includes an analysis for ${slug}`, () => {
      expect(areas.some(a => a.slug === slug)).toBe(true);
      expect(articles.some(a => a.area === slug && a.sections.length > 0 && a.references.length > 0 && a.officialSources?.some(s => s.url.startsWith('https://')))).toBe(true);
    });
  }
  it('has exactly the nine definitive areas, in order', () => expect(areas.map(a => a.slug)).toEqual(['tributario','execucoes-fiscais','agrario','agronegocio','bancario','previdenciario','aereo','saude','consumidor']));
  it('keeps retired areas out of the listings', () => expect(visibleArticles(true).some(a => a.area === 'civil' || a.area === 'trabalhista')).toBe(false));
  it('lists Civil and Trabalho analyses in the blog library only', () => { const blog = visibleArticles(false, undefined, true); expect(blog.some(a => a.area === 'civil')).toBe(true); expect(blog.some(a => a.area === 'trabalhista')).toBe(true); expect(areas.some(a => a.slug === 'civil' || a.slug === 'trabalhista')).toBe(false); });
  it('still opens retired-area analyses by direct link', () => expect(visibleArticles(false, undefined, true).some(a => a.area === 'trabalhista')).toBe(true));
  it('excludes Penal', () => expect(areas.some(a => a.slug === 'penal')).toBe(false));
  it('excludes Família', () => expect(areas.some(a => a.slug === 'familia-sucessoes')).toBe(false));
  it('only returns actual library references', () => {
    expect(validArticleSlugs(['inventado', articles[0]?.slug ?? '', articles[0]?.slug ?? ''])).toEqual([articles[0]?.slug]);
  });
});
