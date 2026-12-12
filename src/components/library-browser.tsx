import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { areas, type Article } from '@/lib/content';
import { searchLibrary, topics } from '@/lib/library-search';
import { ArticleCard } from './blog-shell';
import { Button } from './ui/button';

export function LibraryBrowser({articles,area='',topic=''}:{articles:Article[];area?:string;topic?:string}) {
  const [query,setQuery]=useState(''); const [selectedArea,setArea]=useState(area); const [selectedTopic,setTopic]=useState(topic); const [kind,setKind]=useState('');
  const list=searchLibrary(articles,{query,area:selectedArea,topic:selectedTopic,kind});
  return <div className="space-y-8">
    <div className="space-y-4">
      <label className="block text-sm font-medium">Pesquisar na biblioteca<div className="mt-2 flex items-center gap-3 border border-input bg-background px-3"><Search className="size-4 shrink-0 text-muted-foreground"/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Assunto, fundamento legal, jurisprudência…" className="w-full min-w-0 bg-background py-3 outline-none"/></div></label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm">Área<select disabled={Boolean(area)} value={selectedArea} onChange={e=>{setArea(e.target.value);setTopic('');}} className="mt-2 w-full min-w-0 border border-input bg-background p-3"><option value="">Todas as áreas</option>{areas.map(a=><option key={a.slug} value={a.slug}>{a.name}</option>)}</select></label>
        <label className="text-sm">Subárea<select disabled={Boolean(topic)} value={selectedTopic} onChange={e=>setTopic(e.target.value)} className="mt-2 w-full min-w-0 border border-input bg-background p-3"><option value="">Todas as subáreas</option>{topics.filter(t=>!selectedArea||t.area===selectedArea).map(t=><option key={t.slug} value={t.slug}>{t.name}</option>)}</select></label>
        <label className="text-sm">Publicação<select value={kind} onChange={e=>setKind(e.target.value)} className="mt-2 w-full border border-input bg-background p-3"><option value="">Todos os tipos</option>{['Análise','Jurisprudência','Súmula','Tese'].map(t=><option key={t}>{t}</option>)}</select></label>
      </div>
    </div>
    <div className="flex items-center justify-between gap-3"><p aria-live="polite" className="text-sm text-muted-foreground">{list.length} {list.length===1?'publicação encontrada':'publicações encontradas'}</p><Button variant="ghost" size="sm" onClick={()=>{setQuery('');setArea(area);setTopic(topic);setKind('');}}><X className="size-4"/>Limpar filtros</Button></div>
    <div className="grid gap-10 sm:grid-cols-2">{list.map(a=><ArticleCard key={a.slug} article={a}/>)}</div>
    {!list.length&&<p className="border-t border-border py-6 text-muted-foreground">{articles.length?'Nenhuma análise aprovada corresponde a esta pesquisa.':'As análises aguardam revisão editorial do Dr. Domingos.'}</p>}
  </div>;
}