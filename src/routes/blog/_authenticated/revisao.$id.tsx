import { createFileRoute, Link } from '@tanstack/react-router';
import { queryOptions, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { ArrowLeft, CheckCheck, MessageSquare, Undo2 } from 'lucide-react';
import { reviewDetails, decideReview } from '@/lib/review.functions';
import { canDecideReview } from '@/lib/review-rules';
import { asArticle } from '@/lib/editorial.functions';
import { areas } from '@/lib/blog-meta';
import type { Database } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { Page } from '@/components/blog-shell';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';

const options = (id: string) => queryOptions({ queryKey: ['review', id], queryFn: () => reviewDetails({ data: { id } }) });
export const Route = createFileRoute('/blog/_authenticated/revisao/$id')({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(options(params.id)),
  head: () => ({ meta: [
    { title: 'Revisão jurídica | Fujii Advocacia' },
    { name: 'description', content: 'Revisão privada dos artigos jurídicos com comentários e histórico editorial.' },
    { property: 'og:title', content: 'Revisão jurídica | Fujii Advocacia' },
    { property: 'og:description', content: 'Aprovação e acompanhamento editorial da biblioteca Fujii.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }),
  component: Review,
});
const labels: Record<string, string> = { baseline: 'Versão inicial registrada', created: 'Artigo criado', edited: 'Texto alterado', submitted: 'Enviado para revisão', returned: 'Devolvido para ajustes', approved: 'Aprovado e publicado', comment: 'Comentário' };
const date = (value: string) => new Date(value).toLocaleString('pt-BR');
function Review() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(options(id));
  const action = useServerFn(decideReview);
  const client = useQueryClient();
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [version, setVersion] = useState<string | null>(null);
  const historic = data.history.find(item => item.id === version);
  const row = historic ? historic.snapshot as unknown as Database['public']['Tables']['editorial_articles']['Row'] : data.article;
  const article = asArticle(row);
  const canDecide = canDecideReview(data.roles, data.article.status) && !historic;
  async function submit(decision: 'comment' | 'return' | 'approve') {
    setBusy(true); setMessage('');
    try {
      await action({ data: { id, action: decision, comment, updatedAt: data.article.updated_at } });
      setComment('');
      await Promise.all([client.invalidateQueries({ queryKey: ['review', id] }), client.invalidateQueries({ queryKey: ['editorial'] }), client.invalidateQueries({ queryKey: ['public-articles'] })]);
      setMessage(decision === 'approve' ? 'Artigo aprovado e publicado.' : decision === 'return' ? 'Artigo devolvido para ajustes.' : 'Comentário registrado.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível registrar a revisão.');
      await client.invalidateQueries({ queryKey: ['review', id] });
    } finally { setBusy(false); }
  }
  return <Page><section className="mx-auto max-w-7xl px-5 py-10">
    <Button variant="link" asChild className="px-0"><Link to="/blog/admin"><ArrowLeft className="size-4" />Painel editorial</Link></Button>
    <div className="mt-5 border-b border-border pb-6"><p className="text-sm text-gold-deep">Revisão jurídica · Dr. Domingos</p><h1 className="mt-2 text-4xl">{article.title}</h1><p className="mt-3 text-sm text-muted-foreground">{areas.find(area => area.slug === article.area)?.name} · {data.article.status === 'review' ? 'Em revisão' : data.article.status === 'published' ? 'Publicado' : 'Aguardando ajustes'} · Atualizado em {date(data.article.updated_at)}</p></div>
    <div className="grid min-w-0 gap-12 pt-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <article className="min-w-0 break-words">
        {historic && <div className="mb-6 border-l-2 border-primary bg-muted p-4"><p>Versão de {date(historic.created_at)}</p><Button variant="link" className="px-0" onClick={() => setVersion(null)}>Voltar ao texto atual</Button></div>}
        <p className="text-lg leading-relaxed text-muted-foreground">{article.excerpt}</p>
        {article.sections.map((section, index) => <section key={index} className="mt-8"><h2 className="text-2xl">{section.heading}</h2>{section.paragraphs.map((paragraph, i) => <p key={i} className="mt-4 leading-relaxed whitespace-pre-line">{paragraph}</p>)}</section>)}
        <section className="mt-10 border-t pt-6"><h2 className="text-2xl">Fontes oficiais</h2>{article.officialSources?.map(source => <a className="mt-3 block break-words text-gold-deep underline" key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label}</a>)}</section>
      </article>
      <aside className="min-w-0 space-y-8">
        <section className="border-b pb-8"><h2 className="text-2xl">Parecer da revisão</h2><label htmlFor="review-comment" className="mt-4 block text-sm">Comentário ou solicitação de ajustes</label><textarea id="review-comment" maxLength={5000} value={comment} onChange={event => setComment(event.target.value)} disabled={busy || !!historic} className="mt-2 min-h-36 w-full rounded border border-input bg-background p-3" />
          <div className="mt-3 flex flex-col gap-3"><Button variant="outline" disabled={busy || !comment.trim() || !!historic} onClick={() => submit('comment')}><MessageSquare className="size-4" />Registrar comentário</Button>{canDecide && <><Button variant="outline" disabled={busy || !comment.trim()} onClick={() => submit('return')}><Undo2 className="size-4" />Solicitar ajustes</Button><Button disabled={busy} onClick={() => setConfirm(true)}><CheckCheck className="size-4" />Aprovar e publicar</Button></>}</div><p className="mt-4 text-sm" role="status">{message}</p>
          {data.article.reviewed_at && <p className="mt-3 text-sm text-muted-foreground">Aprovação registrada em {date(data.article.reviewed_at)}.</p>}
        </section>
        <section><h2 className="text-2xl">Histórico de revisões</h2><p className="mt-2 text-xs text-muted-foreground">Últimos 100 registros</p><ol className="mt-4 border-l border-border pl-5">{data.history.map(item => <li key={item.id} className="mb-6 break-words"><p className="text-sm font-semibold">{labels[item.event] ?? item.event}</p><p className="mt-1 text-xs text-muted-foreground">{date(item.created_at)} · {item.actor_id === data.userId ? 'Você' : item.actor_id ? `Responsável ${item.actor_id.slice(0,8)}` : 'Registro inicial'}</p>{item.comment && <p className="mt-3 whitespace-pre-wrap text-sm">{item.comment}</p>}<Button variant="link" size="sm" className="h-auto px-0 pt-2" onClick={() => setVersion(item.id)}>Ver versão do artigo</Button></li>)}</ol></section>
      </aside>
    </div>
    <AlertDialog open={confirm} onOpenChange={setConfirm}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Aprovar e publicar este artigo?</AlertDialogTitle><AlertDialogDescription>A redação atual ficará disponível aos visitantes da biblioteca Fujii. A aprovação será registrada no histórico.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => submit('approve')}>Confirmar publicação</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </section></Page>;
}