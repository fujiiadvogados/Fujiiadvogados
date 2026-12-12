import { z } from 'zod';
import { getArticle } from './content';
export const questionSchema = z.object({ question: z.string().trim().min(10).max(2000) });
export type LegalAnswer = { summary: string; legalBasis: string; caseLaw: string; practicalEffects: string; articleSlugs: string[]; limitations: string };
export function validArticleSlugs(slugs: string[]) { return [...new Set(slugs)].filter(slug => Boolean(getArticle(slug))); }
