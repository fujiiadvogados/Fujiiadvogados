import { describe, expect, it } from 'vitest';
import { areas, articles } from '@/lib/content';
import { validArticleSlugs } from '@/lib/legal-query';
describe('Library coverage', () => {
  for (const slug of ['tributario','agrario','agronegocio','previdenciario','trabalhista','civil','consumidor','saude']) {
    it(`includes an analysis for ${slug}`, () => {
      expect(areas.some(a => a.slug === slug)).toBe(true);
      expect(articles.some(a => a.area === slug && a.sections.length > 0 && a.references.length > 0 && a.officialSources?.some(s => s.url.startsWith('https://')))).toBe(true);
    });
  }
  it('excludes Penal', () => expect(areas.some(a => a.slug === 'penal')).toBe(false));
  it('excludes Família', () => expect(areas.some(a => a.slug === 'familia-sucessoes')).toBe(false));
  it('only returns actual library references', () => {
    expect(validArticleSlugs(['inventado', articles[0]?.slug ?? '', articles[0]?.slug ?? ''])).toEqual([articles[0]?.slug]);
  });
});
