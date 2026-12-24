import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, LoaderCircle, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Article } from '@/lib/blog-meta';
import type { LegalAnswer } from '@/lib/legal-query';
// Consulta com IA desligada por decisão de 2026-12-12: dependia do gateway do Lovable.
const CONSULTA_IA_LIGADA = false;

export function LegalConsultation({ articles }: { articles: Article[] }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<LegalAnswer>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setLoading(true); setError(''); setAnswer(undefined);
    try {
      const response = await fetch('/api/public/consulta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }) });
      if (!response.ok) { const data = await response.json(); throw new Error(data.error); }
      if (!response.body) throw new Error('Resposta indisponível.');
      const reader = response.body.getReader(); const decoder = new TextDecoder(); let buffer = ''; let complete = false;
      while (true) {
        const { done, value } = await reader.read(); buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split('\n'); buffer = lines.pop() ?? '';
        for (const line of lines) if (line.trim()) {
          const data = JSON.parse(line);
          if (data.type === 'error') throw new Error(data.message);
          if (data.type === 'result') { setAnswer(data.answer); complete = true; }
        }
        if (done) break;
      }
      if (!complete) throw new Error('A resposta foi interrompida.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Consulta indisponível.'); }
    finally { setLoading(false); }
  }
  if (!CONSULTA_IA_LIGADA) return null;
  return <section className="mx-auto max-w-6xl px-5 py-12 border-y border-border">
    <div className="grid md:grid-cols-[1fr_1.4fr] gap-8">
      <div><p className="eyebrow">Pesquisa jurídica · IA</p><h2 className="text-3xl mt-3">Qual é a sua dúvida?</h2><p className="mt-3 text-sm text-muted-foreground">Informação geral, não aconselhamento jurídico. Não envie nomes, documentos ou dados pessoais.</p></div>
      <form onSubmit={submit} className="space-y-3"><label htmlFor="legal-question" className="text-sm font-medium">Descreva a questão jurídica</label>
        <textarea id="legal-question" required minLength={10} maxLength={2000} value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ex.: O produtor rural pode pedir recuperação judicial?" className="w-full min-h-28 rounded border border-input bg-background p-4 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
        <Button disabled={loading} type="submit">{loading ? <LoaderCircle className="animate-spin" /> : <Search />} {loading ? 'Consultando a biblioteca…' : 'Consultar biblioteca'}</Button>
      </form>
    </div>
    {error && <p role="alert" className="text-destructive mt-6">{error}</p>}
    {answer && <div aria-live="polite" className="mt-10 max-w-3xl space-y-6">
      <h3 className="text-3xl">Análise informativa</h3><p>{answer.summary}</p>
      {[['Fundamentos legais',answer.legalBasis],['Jurisprudência e súmulas',answer.caseLaw],['Consequências práticas',answer.practicalEffects]].map(([title,text]) => <div key={title}><h4 className="text-2xl mb-2">{title}</h4><p className="text-muted-foreground whitespace-pre-line leading-relaxed">{text}</p></div>)}
      {answer.articleSlugs.length > 0 && <div><h4 className="text-2xl mb-3">Análises relacionadas</h4>{answer.articleSlugs.map(slug => { const a = articles.find(article => article.slug === slug); return a ? <Link key={slug} to="/blog/artigo/$slug" params={{ slug }} className="flex items-center gap-2 border-t border-border py-3 text-gold-deep">{a.title}<ArrowUpRight className="size-4 shrink-0" /></Link> : null; })}</div>}
      <p className="text-sm text-muted-foreground border-t border-border pt-4">{answer.limitations}</p>
    </div>}
  </section>;
}
