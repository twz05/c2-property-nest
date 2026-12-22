CREATE POLICY "anyone reads photos of published listings"
ON storage.objects FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'property-images'
  AND EXISTS (
    SELECT 1
    FROM public.property_images AS image
    JOIN public.properties AS property ON property.id = image.property_id
    WHERE image.storage_path = storage.objects.name
      AND property.status = 'published'
      AND (storage.foldername(storage.objects.name))[1] = property.owner_id::text
      AND (storage.foldername(storage.objects.name))[2] = property.id::text
  )
);
COMMENT ON POLICY "anyone reads photos of published listings" ON storage.objects IS 'Intentional public read access for published listing photos, including native app clients. Unpublished objects remain protected; the bucket must remain private.';