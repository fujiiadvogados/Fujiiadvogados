CREATE TABLE public.editorial_history (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 article_id uuid NOT NULL REFERENCES public.editorial_articles(id) ON DELETE RESTRICT,
 actor_id uuid,
 event text NOT NULL,
 comment text NOT NULL DEFAULT '',
 snapshot jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.editorial_history TO authenticated;
GRANT ALL ON public.editorial_history TO service_role;
ALTER TABLE public.editorial_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY editorial_history_read ON public.editorial_history FOR SELECT TO authenticated USING (
 (select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'reviewer')) OR
 article_id IN (SELECT id FROM public.editorial_articles WHERE author_id = (select auth.uid()))
);
CREATE INDEX editorial_history_article_date_idx ON public.editorial_history(article_id, created_at DESC);
CREATE INDEX editorial_history_actor_idx ON public.editorial_history(actor_id);
INSERT INTO public.editorial_history(article_id,event,snapshot)
 SELECT id,'baseline',to_jsonb(a) FROM public.editorial_articles a;
CREATE FUNCTION public.record_editorial_history() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE event_name text;
BEGIN
 IF TG_OP = 'INSERT' THEN event_name := 'created';
 ELSIF (NEW.title,NEW.excerpt,NEW.sections,NEW.sources,NEW.area,NEW.kind,NEW.slug) IS DISTINCT FROM (OLD.title,OLD.excerpt,OLD.sections,OLD.sources,OLD.area,OLD.kind,OLD.slug) THEN event_name := 'edited';
 ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
  event_name := CASE NEW.status WHEN 'published' THEN 'approved' WHEN 'review' THEN 'submitted' ELSE 'returned' END;
 ELSE RETURN NEW;
 END IF;
 INSERT INTO public.editorial_history(article_id,actor_id,event,snapshot) VALUES(NEW.id,auth.uid(),event_name,to_jsonb(NEW));
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.record_editorial_history() FROM public, anon, authenticated;
CREATE TRIGGER editorial_history_capture AFTER INSERT OR UPDATE ON public.editorial_articles FOR EACH ROW EXECUTE FUNCTION public.record_editorial_history();
CREATE FUNCTION public.review_editorial_article(p_article_id uuid,p_action text,p_comment text,p_expected_updated_at timestamptz) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE article public.editorial_articles; reviewer boolean; editor boolean; result_id uuid;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
 reviewer := public.has_role(auth.uid(),'reviewer'); editor := public.has_role(auth.uid(),'admin');
 IF NOT (reviewer OR editor) THEN RAISE EXCEPTION 'Acesso editorial não autorizado'; END IF;
 IF p_action NOT IN ('comment','return','approve') THEN RAISE EXCEPTION 'Decisão inválida'; END IF;
 IF p_action <> 'comment' AND NOT reviewer THEN RAISE EXCEPTION 'Somente o revisor pode decidir'; END IF;
 IF length(trim(coalesce(p_comment,''))) > 5000 THEN RAISE EXCEPTION 'Comentário muito longo'; END IF;
 IF p_action IN ('comment','return') AND length(trim(coalesce(p_comment,''))) = 0 THEN RAISE EXCEPTION 'Escreva um comentário'; END IF;
 SELECT * INTO article FROM public.editorial_articles WHERE id=p_article_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Artigo não encontrado'; END IF;
 IF article.updated_at IS DISTINCT FROM p_expected_updated_at THEN RAISE EXCEPTION 'O artigo foi atualizado. Reabra a revisão antes de continuar.'; END IF;
 IF p_action <> 'comment' AND article.status <> 'review' THEN RAISE EXCEPTION 'O artigo precisa estar em revisão'; END IF;
 IF length(trim(coalesce(p_comment,''))) > 0 THEN
  INSERT INTO public.editorial_history(article_id,actor_id,event,comment,snapshot) VALUES(article.id,auth.uid(),'comment',trim(p_comment),to_jsonb(article)) RETURNING id INTO result_id;
 END IF;
 IF p_action <> 'comment' THEN
  UPDATE public.editorial_articles SET status=CASE p_action WHEN 'approve' THEN 'published' ELSE 'draft' END WHERE id=article.id;
 END IF;
 RETURN article.id;
END $$;
REVOKE EXECUTE ON FUNCTION public.review_editorial_article(uuid,text,text,timestamptz) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.review_editorial_article(uuid,text,text,timestamptz) TO authenticated, service_role;