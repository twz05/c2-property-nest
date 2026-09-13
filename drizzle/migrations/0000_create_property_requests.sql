CREATE TABLE public.property_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  headline text NOT NULL,
  transaction public.transaction_type NOT NULL DEFAULT 'sale',
  region text,
  areas text,
  property_type text,
  bedrooms_min integer,
  capacity_min integer,
  budget_max numeric,
  details text,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.property_requests TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.property_requests TO authenticated;
GRANT ALL ON public.property_requests TO service_role;

ALTER TABLE public.property_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Open requests are public"
ON public.property_requests FOR SELECT
TO anon, authenticated
USING (status = 'open' OR user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Members create their own requests"
ON public.property_requests FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Owners and admins update requests"
ON public.property_requests FOR UPDATE
TO authenticated
USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
WITH CHECK (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Owners and admins delete requests"
ON public.property_requests FOR DELETE
TO authenticated
USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER property_requests_updated_at
BEFORE UPDATE ON public.property_requests
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX property_requests_created_idx ON public.property_requests (created_at DESC);