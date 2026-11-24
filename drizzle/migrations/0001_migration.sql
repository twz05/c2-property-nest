DROP POLICY "listing owner updates enquiry" ON public.enquiries;
CREATE POLICY "listing owner updates enquiry" ON public.enquiries FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(),'admin') OR EXISTS (SELECT 1 FROM public.properties p WHERE p.id = enquiries.property_id AND p.owner_id = auth.uid()))
WITH CHECK (public.has_role(auth.uid(),'admin') OR EXISTS (SELECT 1 FROM public.properties p WHERE p.id = enquiries.property_id AND p.owner_id = auth.uid()));

DROP POLICY "anyone can send an enquiry" ON public.enquiries;
CREATE POLICY "anyone can send an enquiry" ON public.enquiries FOR INSERT TO anon, authenticated
WITH CHECK (
  ((auth.uid() IS NULL AND sender_id IS NULL) OR sender_id = auth.uid())
  AND EXISTS (SELECT 1 FROM public.properties p WHERE p.id = enquiries.property_id AND p.status = 'published')
);

DROP POLICY "provider updates enquiry" ON public.service_enquiries;
CREATE POLICY "provider updates enquiry" ON public.service_enquiries FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(),'admin') OR EXISTS (SELECT 1 FROM public.service_providers p WHERE p.id = service_enquiries.provider_id AND p.owner_id = auth.uid()))
WITH CHECK (public.has_role(auth.uid(),'admin') OR EXISTS (SELECT 1 FROM public.service_providers p WHERE p.id = service_enquiries.provider_id AND p.owner_id = auth.uid()));

DROP POLICY "anyone can send a service enquiry" ON public.service_enquiries;
CREATE POLICY "anyone can send a service enquiry" ON public.service_enquiries FOR INSERT TO anon, authenticated
WITH CHECK (
  ((auth.uid() IS NULL AND sender_id IS NULL) OR sender_id = auth.uid())
  AND EXISTS (SELECT 1 FROM public.service_providers p WHERE p.id = service_enquiries.provider_id AND p.status = 'published')
);

DROP POLICY "published property images are public" ON storage.objects;
CREATE POLICY "published property images are public" ON storage.objects FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'property-images'
  AND EXISTS (
    SELECT 1 FROM public.property_images pi
    JOIN public.properties p ON p.id = pi.property_id
    WHERE pi.storage_path = objects.name
      AND p.status = 'published'
      AND (p.owner_id)::text = (storage.foldername(objects.name))[1]
  )
);