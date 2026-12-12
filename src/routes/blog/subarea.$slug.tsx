import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { Page } from '@/components/blog-shell';
import { LibraryBrowser } from '@/components/library-browser';
import { LegalConsultation } from '@/components/legal-consultation';
import { getArea } from '@/lib/content';
import { topics } from '@/lib/library-search';
import { publicArticles } from '@/lib/editorial.functions';

export const Route=createFileRoute('/blog/subarea/$slug')({
  loader:async({params})=>{const topic=topics.find(t=>t.slug===params.slug);if(!topic)throw notFound();const area=getArea(topic.area);if(!area)throw notFound();return {topic,area,articles:await publicArticles()};},
  head:({loaderData})=>{const title=loaderData?`${loaderData.topic.name} | Blog Fujii`:'Subárea não encontrada | Fujii';const description=loaderData?`Análises aprovadas sobre ${loaderData.topic.name.toLowerCase()}, em ${loaderData.area.name}: fundamentos legais, jurisprudência e consequências práticas para cidadãos e empresas.`:'Biblioteca jurídica Fujii.';return {meta:[{title},{name:'description',content:description},{property:'og:title',content:title},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]};},
  component:Subarea,
});
function Subarea(){const {topic,area,articles}=Route.useLoaderData();return <Page><section className="mx-auto max-w-5xl px-5 py-12"><Link to="/blog/area/$slug" params={{slug:area.slug}} className="eyebrow">{area.name}</Link><h1 className="mt-4 text-4xl md:text-6xl leading-tight break-words">{topic.name}</h1><div className="gold-rule my-8 w-20"/><LibraryBrowser articles={articles} area={area.slug} topic={topic.slug}/></section><LegalConsultation articles={articles}/></Page>;}