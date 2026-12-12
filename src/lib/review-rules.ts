import { z } from 'zod';

export const reviewDecisionSchema = z.object({
  id: z.string().uuid(),
  action: z.enum(['comment', 'return', 'approve']),
  comment: z.string().trim().max(5000),
  updatedAt: z.string().datetime({ offset: true }),
}).refine(value => value.action === 'approve' || value.comment.length > 0, {
  message: 'Escreva um comentário.', path: ['comment'],
});

export function canDecideReview(roles: readonly string[], status: string) {
  return roles.includes('reviewer') && status === 'review';
}