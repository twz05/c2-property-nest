-- ---------- property images ----------
CREATE TABLE IF NOT EXISTS public.property_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  public_url text,
  alt text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS property_images_property_idx ON public.property_images (property_id, sort_order);

GRANT SELECT ON public.property_images TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.property_images TO authenticated;
GRANT ALL ON public.property_images TO service_role;

ALTER TABLE public.property_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "images of published properties are public"
ON public.property_images FOR SELECT TO anon, authenticated
USING (EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id AND p.status = 'published'));

CREATE POLICY "owners read own property images"
ON public.property_images FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id AND (p.owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));

CREATE POLICY "owners insert own property images"
ON public.property_images FOR INSERT TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id AND (p.owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));

CREATE POLICY "owners update own property images"
ON public.property_images FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id AND (p.owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))))
WITH CHECK (EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id AND (p.owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));

CREATE POLICY "owners delete own property images"
ON public.property_images FOR DELETE TO authenticated
USING (EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id AND (p.owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));

-- ---------- storage policies ----------
CREATE POLICY "property images are viewable"
ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'property-images');

CREATE POLICY "users upload their own property images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'property-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "users update their own property images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'property-images' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'property-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "users delete their own property images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'property-images' AND (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- messaging ----------
CREATE OR REPLACE FUNCTION public.can_access_enquiry(_enquiry_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.enquiries e
    LEFT JOIN public.properties p ON p.id = e.property_id
    WHERE e.id = _enquiry_id
      AND (e.sender_id = _user_id OR p.owner_id = _user_id OR public.has_role(_user_id, 'admin'))
  )
$$;

REVOKE ALL ON FUNCTION public.can_access_enquiry(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_enquiry(uuid, uuid) TO authenticated, service_role;

CREATE TABLE IF NOT EXISTS public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id uuid NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  sender_name text,
  body text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS messages_enquiry_idx ON public.messages (enquiry_id, created_at);

GRANT SELECT, INSERT, UPDATE ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "thread participants read messages"
ON public.messages FOR SELECT TO authenticated
USING (public.can_access_enquiry(enquiry_id, auth.uid()));

CREATE POLICY "thread participants send messages"
ON public.messages FOR INSERT TO authenticated
WITH CHECK (sender_id = auth.uid() AND public.can_access_enquiry(enquiry_id, auth.uid()));

CREATE POLICY "thread participants mark messages read"
ON public.messages FOR UPDATE TO authenticated
USING (public.can_access_enquiry(enquiry_id, auth.uid()))
WITH CHECK (public.can_access_enquiry(enquiry_id, auth.uid()));

-- first message in the thread mirrors the enquiry itself
CREATE OR REPLACE FUNCTION public.enquiry_to_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.messages (enquiry_id, sender_id, sender_name, body)
  VALUES (NEW.id, NEW.sender_id, NEW.name, NEW.message);
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.enquiry_to_message() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS enquiries_create_thread ON public.enquiries;
CREATE TRIGGER enquiries_create_thread
AFTER INSERT ON public.enquiries
FOR EACH ROW EXECUTE FUNCTION public.enquiry_to_message();

-- backfill threads for existing enquiries
INSERT INTO public.messages (enquiry_id, sender_id, sender_name, body, created_at)
SELECT e.id, e.sender_id, e.name, e.message, e.created_at
FROM public.enquiries e
WHERE NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.enquiry_id = e.id);