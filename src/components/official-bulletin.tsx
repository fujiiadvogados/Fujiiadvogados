import { useQuery } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import { getBulletin } from '@/lib/bulletin.functions';
export function OfficialBulletin() {
  const { data, isPending } = useQuery({ queryKey: ['official-bulletin'], queryFn: () => getBulletin(), staleTime: 30 * 60 * 1000, refetchInterval: 30 * 60 * 1000, retry: false });
  return <section className="mx-auto max-w-6xl px-5 mt-16">
    <p className="eyebrow">Direto dos tribunais</p><h2 className="text-4xl mt-3">Informativo jurídico</h2>
    <p className="text-sm text-muted-foreground mt-3">Publicações oficiais · STJ e STF</p>
    {isPending && <p role="status" className="py-6 text-muted-foreground">Consultando os tribunais…</p>}
    <div className="grid md:grid-cols-2 gap-x-12 mt-6">{data?.items.map(item => <a key={item.url} href={item.url} target="_blank" rel="noreferrer" className="border-t border-border py-5 group">
      <p className="eyebrow">{item.source}</p><h3 className="text-2xl mt-2 group-hover:text-gold-deep">{item.title} <ExternalLink className="inline size-3" /></h3>
      <time className="text-xs text-muted-foreground">{!Number.isNaN(Date.parse(item.date)) ? new Date(item.date).toLocaleDateString('pt-BR') : 'Data não informada'}</time>
    </a>)}</div>
    {data?.errors.map(e => <p key={e} className="text-sm text-muted-foreground mt-3">{e}</p>)}
  </section>;
}
