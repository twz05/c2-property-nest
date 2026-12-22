DROP POLICY IF EXISTS "anyone can subscribe" ON public.newsletter_subscribers;
CREATE POLICY "anyone can subscribe" ON public.newsletter_subscribers
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    subscribed = true
    AND ((auth.uid() IS NULL AND user_id IS NULL) OR user_id IS NULL OR user_id = auth.uid())
    AND (auth.uid() IS NOT NULL OR user_id IS NULL)
    AND length(email) <= 255
    AND email = lower(btrim(email))
    AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    AND segment IN ('investor','operator','advertiser','professional')
    AND (name IS NULL OR length(name) <= 200)
    AND (source IS NULL OR length(source) <= 100)
  );

DROP POLICY IF EXISTS "published property images are public" ON storage.objects;