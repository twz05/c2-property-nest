DELETE FROM public.enquiries WHERE property_id IN (SELECT id FROM public.properties WHERE is_demo);
DELETE FROM public.favourites WHERE property_id IN (SELECT id FROM public.properties WHERE is_demo);
DELETE FROM public.properties WHERE is_demo;