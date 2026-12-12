import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { areas, type Article } from './content';
import type { Database } from '@/integrations/supabase/types';
export function asArticle(row: Database['public']['Tables']['editorial_articles']['Row']): Article {
 return { slug: row.slug, title: row.title, area: row.area, excerpt: row.excerpt, date: (row.published_at ?? row.updated_at).slice(0,10), readMinutes: 5, unreviewed: row.published_without_review, type: row.kind as Article['type'], references: [], sections: row.sections as unknown as Article['sections'], ...(row.sources ? {officialSources: row.sources as unknown as NonNullable<Article['officialSources']>} : {}) };
}
export const publicArticles = createServerFn({method:'GET'}).handler(async () => {
 const url=process.env['SUPABASE_URL']; const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
 // Sem as chaves do Supabase (ex.: build estático), o blog abre vazio em vez de quebrar a página.
 if(!url || !key) { console.warn('[blog] SUPABASE_URL/SUPABASE_PUBLISHABLE_KEY ausentes: acervo vazio.'); return []; }
 const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
 const {data,error}=await client.from('editorial_articles').select('*').eq('status','published').order('published_at',{ascending:false});
 if(error) throw new Error('Acervo indisponível'); return (data ?? []).map(asArticle);
});
export const editorialList=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async ({context})=>{
 const {data:roles}=await context.supabase.from('user_roles').select('role').eq('user_id',context.userId);
 if(!roles?.length) return {roles:[],rows:[]};
 const {data,error}=await context.supabase.from('editorial_articles').select('*').order('updated_at',{ascending:false});
 if(error) throw new Error(error.message);return {roles:roles.map(r=>r.role),rows:data ?? []};
});
const schema=z.object({id:z.string().uuid().optional(),slug:z.string().regex(/^[a-z0-9-]+$/),title:z.string().min(5),area:z.string().refine(s=>areas.some(a=>a.slug===s)),excerpt:z.string(),kind:z.enum(['Análise','Jurisprudência','Súmula','Tese']),sections:z.array(z.object({heading:z.string(),paragraphs:z.array(z.string())})),sources:z.array(z.object({label:z.string(),url:z.string().url().startsWith('https://')}))});
export const saveEditorial=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(schema).handler(async({context,data})=>{
 const {id,...values}=data;
 const result=id?await context.supabase.from('editorial_articles').update(values).eq('id',id).select().single():await context.supabase.from('editorial_articles').insert({...values,author_id:context.userId}).select().single();
 if(result.error) throw new Error(result.error.message);return result.data;
});
export const changeEditorialStatus=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid(),status:z.enum(['draft','review','published'])})).handler(async({context,data})=>{
 const {error}=await context.supabase.from('editorial_articles').update({status:data.status}).eq('id',data.id).select().single();if(error)throw new Error(error.message);return {ok:true};
});
