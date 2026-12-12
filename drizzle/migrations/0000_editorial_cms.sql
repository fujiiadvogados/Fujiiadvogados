CREATE TYPE public.app_role AS ENUM ('admin', 'reviewer');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL, role public.app_role NOT NULL, UNIQUE(user_id, role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_role_read ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE TABLE public.editorial_articles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text NOT NULL UNIQUE, title text NOT NULL, area text NOT NULL, excerpt text NOT NULL DEFAULT '', kind text NOT NULL DEFAULT 'Análise', sections jsonb NOT NULL DEFAULT '[]', sources jsonb NOT NULL DEFAULT '[]', status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','review','published')), author_id uuid NOT NULL, reviewed_by uuid, reviewed_at timestamptz, published_at timestamptz, updated_at timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.editorial_articles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.editorial_articles TO authenticated;
GRANT ALL ON public.editorial_articles TO service_role;
ALTER TABLE public.editorial_articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_articles ON public.editorial_articles FOR SELECT TO anon, authenticated USING(status = 'published');
CREATE POLICY owner_articles ON public.editorial_articles FOR SELECT TO authenticated USING (author_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'reviewer'));
CREATE POLICY admin_insert ON public.editorial_articles FOR INSERT TO authenticated WITH CHECK(public.has_role(auth.uid(),'admin') AND author_id = auth.uid() AND status = 'draft' AND reviewed_by IS NULL);
CREATE POLICY editors_update ON public.editorial_articles FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer')) WITH CHECK(public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'));
CREATE POLICY admin_delete ON public.editorial_articles FOR DELETE TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE FUNCTION public.validate_editorial_change() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF TG_OP = 'UPDATE' THEN
  NEW.updated_at := now();
  IF (NEW.title,NEW.excerpt,NEW.sections,NEW.sources,NEW.area,NEW.kind,NEW.slug) IS DISTINCT FROM (OLD.title,OLD.excerpt,OLD.sections,OLD.sources,OLD.area,OLD.kind,OLD.slug) THEN
    NEW.status := 'draft'; NEW.reviewed_by := NULL; NEW.reviewed_at := NULL; NEW.published_at := NULL;
  ELSIF NEW.status = 'published' AND OLD.status <> 'published' THEN
    IF NOT public.has_role(auth.uid(),'reviewer') THEN RAISE EXCEPTION 'Somente o revisor pode aprovar a publicação'; END IF;
    IF OLD.status <> 'review' THEN RAISE EXCEPTION 'Envie o artigo para revisão antes de publicar'; END IF;
    NEW.reviewed_by := auth.uid(); NEW.reviewed_at := now(); NEW.published_at := now();
  ELSIF NEW.status <> 'published' THEN
    NEW.reviewed_by := NULL; NEW.reviewed_at := NULL; NEW.published_at := NULL;
  ELSE
    NEW.reviewed_by := OLD.reviewed_by; NEW.reviewed_at := OLD.reviewed_at; NEW.published_at := OLD.published_at;
  END IF;
 END IF;
 IF NEW.status = 'published' AND (NEW.reviewed_by IS NULL OR NEW.reviewed_at IS NULL OR NEW.published_at IS NULL) THEN RAISE EXCEPTION 'Revisão obrigatória'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER enforce_editorial_review BEFORE INSERT OR UPDATE ON public.editorial_articles FOR EACH ROW EXECUTE FUNCTION public.validate_editorial_change();