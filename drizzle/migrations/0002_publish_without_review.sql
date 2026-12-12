ALTER TABLE public.editorial_articles ADD COLUMN published_without_review boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.validate_editorial_change()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $function$
BEGIN
 IF TG_OP = 'UPDATE' THEN
  NEW.updated_at := now();
  IF (NEW.title,NEW.excerpt,NEW.sections,NEW.sources,NEW.area,NEW.kind,NEW.slug) IS DISTINCT FROM (OLD.title,OLD.excerpt,OLD.sections,OLD.sources,OLD.area,OLD.kind,OLD.slug) THEN
    NEW.status := 'draft'; NEW.reviewed_by := NULL; NEW.reviewed_at := NULL; NEW.published_at := NULL; NEW.published_without_review := false;
  ELSIF NEW.status = 'published' AND OLD.status <> 'published' THEN
    IF NEW.published_without_review THEN
      IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Somente o administrador pode publicar sem revisão'; END IF;
      NEW.reviewed_by := NULL; NEW.reviewed_at := NULL; NEW.published_at := now();
    ELSE
      IF NOT public.has_role(auth.uid(),'reviewer') THEN RAISE EXCEPTION 'Somente o revisor pode aprovar a publicação'; END IF;
      IF OLD.status <> 'review' THEN RAISE EXCEPTION 'Envie o artigo para revisão antes de publicar'; END IF;
      NEW.reviewed_by := auth.uid(); NEW.reviewed_at := now(); NEW.published_at := now();
    END IF;
  ELSIF NEW.status <> 'published' THEN
    NEW.reviewed_by := NULL; NEW.reviewed_at := NULL; NEW.published_at := NULL; NEW.published_without_review := false;
  ELSE
    NEW.reviewed_by := OLD.reviewed_by; NEW.reviewed_at := OLD.reviewed_at; NEW.published_at := OLD.published_at; NEW.published_without_review := OLD.published_without_review;
  END IF;
 ELSIF TG_OP = 'INSERT' THEN
  NEW.published_without_review := false;
 END IF;
 IF NEW.status = 'published' AND NOT NEW.published_without_review AND (NEW.reviewed_by IS NULL OR NEW.reviewed_at IS NULL OR NEW.published_at IS NULL) THEN RAISE EXCEPTION 'Revisão obrigatória'; END IF;
 RETURN NEW;
END $function$;

UPDATE public.editorial_articles SET status='published', published_without_review=true WHERE status='review';