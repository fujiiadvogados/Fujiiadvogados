import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { reviewDecisionSchema } from './review-rules';

export const reviewDetails = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    const [article, history, roles] = await Promise.all([
      context.supabase.from('editorial_articles').select('*').eq('id', data.id).single(),
      context.supabase.from('editorial_history').select('*').eq('article_id', data.id).order('created_at', { ascending: false }).limit(100),
      context.supabase.from('user_roles').select('role').eq('user_id', context.userId),
    ]);
    if (article.error || history.error || roles.error) throw new Error('Não foi possível abrir a revisão.');
    if (!roles.data.some(role => role.role === 'admin' || role.role === 'reviewer')) throw new Error('Acesso editorial não autorizado.');
    return { article: article.data, history: history.data, roles: roles.data.map(role => role.role), userId: context.userId };
  });

export const decideReview = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(reviewDecisionSchema)
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc('review_editorial_article', {
      p_article_id: data.id, p_action: data.action, p_comment: data.comment, p_expected_updated_at: data.updatedAt,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });