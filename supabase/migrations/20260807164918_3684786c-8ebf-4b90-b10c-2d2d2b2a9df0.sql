DROP POLICY IF EXISTS "property images are viewable" ON storage.objects;

CREATE POLICY "published property images are public"
ON storage.objects FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'property-images'
  AND EXISTS (
    SELECT 1 FROM public.properties p
    WHERE p.id::text = (storage.foldername(name))[2]
      AND p.status = 'published'::public.listing_status
  )
);

CREATE POLICY "owners and admins read own property images"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'property-images'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR public.has_role(auth.uid(), 'admin')
  )
);

CREATE OR REPLACE FUNCTION public.admin_list_members()
 RETURNS TABLE(id uuid, email text, first_name text, last_name text, full_name text, organisation text, phone text, account_type account_type, membership membership_plan, membership_expires_at timestamp with time zone, admin_notes text, verified boolean, is_admin boolean, created_at timestamp with time zone, last_sign_in_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'not authorised';
  END IF;
  RETURN QUERY
  SELECT
    p.id,
    u.email::text,
    p.first_name,
    p.last_name,
    p.full_name,
    p.organisation,
    p.phone,
    p.account_type,
    p.membership,
    p.membership_expires_at,
    p.admin_notes,
    p.verified,
    EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = p.id AND r.role = 'admin') AS is_admin,
    p.created_at,
    u.last_sign_in_at
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  ORDER BY p.created_at DESC;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_listing_owners()
 RETURNS TABLE(id uuid, email text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'not authorised';
  END IF;
  RETURN QUERY SELECT u.id, u.email::text FROM auth.users u;
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_list_members() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_listing_owners() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_members() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_listing_owners() TO authenticated;

REVOKE ALL ON FUNCTION public.enquiry_to_message() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_profile_admin_fields() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_property_admin_fields() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.can_access_enquiry(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;