import {createFileRoute,useNavigate} from '@tanstack/react-router';
import {useEffect} from 'react';
import {supabase} from '@/integrations/supabase/client';
export const Route=createFileRoute('/blog/auth/callback')({component:Callback,head:()=>({meta:[{title:'Concluindo acesso | Fujii'},{name:'description',content:'Confirmação do acesso editorial Fujii.'},{property:'og:title',content:'Acesso Fujii'},{property:'og:description',content:'Confirmação de acesso.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'},{name:'robots',content:'noindex'}]})});
function Callback(){const nav=useNavigate();useEffect(()=>{let alive=true;supabase.auth.getUser().then(({data})=>{if(alive)nav({to:data.user?'/blog/admin':'/blog/auth',replace:true});});return()=>{alive=false};},[nav]);return <p className="p-8">Confirmando acesso…</p>}
