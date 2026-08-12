CREATE TYPE public.service_category AS ENUM ('solicitor','planning_consultant','architect','finance_broker','surveyor','accountant','insurance','compliance','other');
CREATE TYPE public.directory_status AS ENUM ('draft','pending','published','rejected','archived');
CREATE TYPE public.advert_placement AS ENUM ('homepage','search','listing','directory');

CREATE TABLE public.service_providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  company_name text NOT NULL,
  category public.service_category NOT NULL DEFAULT 'other',
  tagline text,
  description text,
  logo_url text,
  website text,
  phone text,
  email text,
  regions text[] NOT NULL DEFAULT '{}',
  services text[] NOT NULL DEFAULT '{}',
  featured boolean NOT NULL DEFAULT false,
  status public.directory_status NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.service_providers TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_providers TO authenticated;
GRANT ALL ON public.service_providers TO service_role;
ALTER TABLE public.service_providers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "published providers are public" ON public.service_providers
  FOR SELECT TO anon, authenticated USING (status = 'published');
CREATE POLICY "owners read own provider" ON public.service_providers
  FOR SELECT TO authenticated USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "owners insert own provider" ON public.service_providers
  FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "owners update own provider" ON public.service_providers
  FOR UPDATE TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "owners delete own provider" ON public.service_providers
  FOR DELETE TO authenticated USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.guard_provider_admin_fields()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;
  NEW.featured := OLD.featured;
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status NOT IN ('draft','pending','archived') THEN
    NEW.status := OLD.status;
  END IF;
  IF OLD.status = 'published' AND NEW.status = 'published' THEN
    NEW.status := 'pending';
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.guard_provider_admin_fields() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER service_providers_guard BEFORE UPDATE ON public.service_providers
  FOR EACH ROW EXECUTE FUNCTION public.guard_provider_admin_fields();
CREATE TRIGGER service_providers_updated_at BEFORE UPDATE ON public.service_providers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.service_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES public.service_providers(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.service_enquiries TO anon;
GRANT SELECT, INSERT, UPDATE ON public.service_enquiries TO authenticated;
GRANT ALL ON public.service_enquiries TO service_role;
ALTER TABLE public.service_enquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone can send a service enquiry" ON public.service_enquiries
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "provider or sender reads" ON public.service_enquiries
  FOR SELECT TO authenticated USING (
    sender_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin')
    OR EXISTS (SELECT 1 FROM public.service_providers p WHERE p.id = provider_id AND p.owner_id = auth.uid())
  );
CREATE POLICY "provider updates enquiry" ON public.service_enquiries
  FOR UPDATE TO authenticated USING (
    public.has_role(auth.uid(), 'admin')
    OR EXISTS (SELECT 1 FROM public.service_providers p WHERE p.id = provider_id AND p.owner_id = auth.uid())
  ) WITH CHECK (true);

CREATE TABLE public.adverts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text,
  image_url text,
  target_url text NOT NULL,
  placement public.advert_placement NOT NULL DEFAULT 'homepage',
  active boolean NOT NULL DEFAULT false,
  starts_at timestamptz,
  ends_at timestamptz,
  impressions integer NOT NULL DEFAULT 0,
  clicks integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.adverts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.adverts TO authenticated;
GRANT ALL ON public.adverts TO service_role;
ALTER TABLE public.adverts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "active adverts are public" ON public.adverts
  FOR SELECT TO anon, authenticated USING (
    active AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at > now())
  );
CREATE POLICY "admins read adverts" ON public.adverts
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins insert adverts" ON public.adverts
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins update adverts" ON public.adverts
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins delete adverts" ON public.adverts
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER adverts_updated_at BEFORE UPDATE ON public.adverts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();