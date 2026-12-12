import { XMLParser, XMLValidator } from 'fast-xml-parser';
export async function readOfficialBulletin() {
  const sources = [
    { name: 'STJ · Informativo', url: 'https://processo.stj.jus.br/jurisprudencia/externo/InformativoFeed' },
    { name: 'STF · Notícias', url: 'https://noticias.stf.jus.br/feed/' },
  ];
  const results = await Promise.all(sources.map(async source => {
    try {
      const response = await fetch(source.url);
      if (!response.ok) throw new Error(`Fonte respondeu ${response.status}`);
      const xml = await response.text();
      if (XMLValidator.validate(xml) !== true) throw new Error('Fonte sem XML válido');
      const data = new XMLParser({ ignoreAttributes: false, removeNSPrefix: true }).parse(xml);
      const entries = data.feed?.entry ?? data.rss?.channel?.item;
      if (!entries) throw new Error('Fonte sem itens');
      const list = Array.isArray(entries) ? entries : [entries];
      const items = list.slice(0, 4).map(entry => {
        const title = typeof entry.title === 'string' ? entry.title : entry.title?.['#text'];
        const link = Array.isArray(entry.link) ? entry.link.find((l: { '@_rel'?: string }) => l['@_rel'] === 'alternate') : entry.link;
        const url = typeof link === 'string' ? link : link?.['@_href'];
        if (typeof title !== 'string' || typeof url !== 'string' || !url.startsWith('https://')) return null;
        const host = new URL(url).hostname;
        if (!host.endsWith('.stj.jus.br') && !host.endsWith('.stf.jus.br')) return null;
        return { title: title.replace(/<[^>]*>/g, ''), url, date: String(entry.published ?? entry.updated ?? entry.pubDate ?? ''), source: source.name };
      }).filter((item): item is NonNullable<typeof item> => item !== null);
      return { items, error: null };
    } catch (e) { console.error('Official feed unavailable', source.name); return { items: [], error: `${source.name}: temporariamente indisponível.` }; }
  }));
  return { items: results.flatMap(r => r.items), errors: results.flatMap(r => r.error ? [r.error] : []), checkedAt: new Date().toISOString() };
}
