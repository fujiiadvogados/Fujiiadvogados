import { describe, expect, it } from 'vitest';
import { canDecideReview, reviewDecisionSchema } from '@/lib/review-rules';
const input = { id: '11111111-1111-4111-8111-111111111111', updatedAt: '2026-12-02T02:24:00+00:00', comment: '' };
describe('Revisão jurídica', () => {
  it('permite decisão apenas ao revisor, não ao editor', () => {
    expect(canDecideReview(['admin'], 'review')).toBe(false);
    expect(canDecideReview(['reviewer'], 'review')).toBe(true);
  });
  it('não aprova rascunhos nem artigos já publicados', () => {
    expect(canDecideReview(['reviewer'], 'draft')).toBe(false);
    expect(canDecideReview(['reviewer'], 'published')).toBe(false);
  });
  it('exige comentário para solicitar ajustes', () => {
    expect(reviewDecisionSchema.safeParse({ ...input, action: 'return' }).success).toBe(false);
    expect(reviewDecisionSchema.safeParse({ ...input, action: 'return', comment: 'Revisar a fonte oficial.' }).success).toBe(true);
  });
  it('não salva comentários vazios', () => {
    expect(reviewDecisionSchema.safeParse({ ...input, action: 'comment', comment: '  ' }).success).toBe(false);
  });
});