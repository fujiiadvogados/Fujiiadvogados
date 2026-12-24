import { createFileRoute, Link } from '@tanstack/react-router';
import { Page } from '@/components/blog-shell';
import { LibraryBrowser } from '@/components/library-browser';
import { LegalConsultation } from '@/components/legal-consultation';
import { areas } from '@/lib/content';
import { topics } from '@/lib/library-search';
import { publicArticlesWithRetired } from '@/lib/editorial.functions';

export const Route=createFileRoute('/blog/biblioteca')({
  validateSearch:(search:Record<string,unknown>):{q?:string}=>{const q=search['q'];return typeof q==='string'&&q.trim()?{q:q.slice(0,200)}:{};},
  loader:()=>publicArticlesWithRetired(),
  head:()=>({meta:[
    {title:'Biblioteca do Blog Fujii — Áreas, subáreas e pesquisa jurídica'},
    {name:'description',content:'Pesquise análises aprovadas, fundamentos legais, jurisprudência e súmulas nas nove áreas do Blog Fujii. Informação jurídica para cidadãos e empresas.'},
    {property:'og:title',content:'Biblioteca do Blog Fujii — Pesquisa jurídica'},
    {property:'og:description',content:'Áreas, subáreas, jurisprudência e análises aprovadas para cidadãos e empresas.'},
    {property:'og:type',content:'website'},{name:'twitter:card',content:'summary'},
  ]}),component:Library,
});
function Library(){const articles=Route.useLoaderData();const {q}=Route.useSearch();return <Page>
  <section className="mx-auto max-w-5xl px-5 pt-12 pb-12"><p className="eyebrow">Blog Fujii · Acervo</p><h1 className="mt-4 text-5xl md:text-6xl leading-tight">Biblioteca jurídica</h1><div className="gold-rule my-8 w-20"/><LibraryBrowser articles={articles} initialQuery={q??''}/></section>
  <section className="border-y border-border"><div className="mx-auto max-w-5xl px-5 py-12"><p className="eyebrow">Índice temático</p><h2 className="mt-3 text-4xl">Áreas e subáreas</h2><div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">{areas.map(a=><div key={a.slug} className="border-t border-border pt-5"><Link to="/blog/area/$slug" params={{slug:a.slug}} className="font-display text-3xl text-ink">{a.name}</Link><ul className="mt-4 space-y-3">{topics.filter(t=>t.area===a.slug).map(t=><li key={t.slug}><Link to="/blog/subarea/$slug" params={{slug:t.slug}} className="text-sm text-gold-deep underline underline-offset-4">{t.name}</Link></li>)}</ul></div>)}</div></div></section>
  <LegalConsultation articles={articles}/>
</Page>;}