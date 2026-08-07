CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_first text := NULLIF(trim(NEW.raw_user_meta_data->>'first_name'), '');
  v_last  text := NULLIF(trim(NEW.raw_user_meta_data->>'last_name'), '');
  v_full  text := NULLIF(trim(COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name')), '');
  v_type  public.account_type;
BEGIN
  IF v_first IS NULL AND v_full IS NOT NULL THEN
    v_first := NULLIF(split_part(v_full, ' ', 1), '');
  END IF;
  IF v_last IS NULL AND v_full IS NOT NULL AND position(' ' in v_full) > 0 THEN
    v_last := NULLIF(trim(substring(v_full from position(' ' in v_full) + 1)), '');
  END IF;
  IF v_full IS NULL THEN
    v_full := NULLIF(trim(concat_ws(' ', v_first, v_last)), '');
  END IF;

  -- only operator/advertiser are ever self-assignable; admin must be granted later
  v_type := CASE
    WHEN NEW.raw_user_meta_data->>'account_type' = 'advertiser' THEN 'advertiser'::public.account_type
    ELSE 'operator'::public.account_type
  END;

  INSERT INTO public.profiles (id, full_name, first_name, last_name, organisation, phone, account_type)
  VALUES (NEW.id, v_full, v_first, v_last, NEW.raw_user_meta_data->>'organisation', NEW.raw_user_meta_data->>'phone', v_type);

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, v_type::text::public.app_role)
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END; $function$;

CREATE OR REPLACE FUNCTION public.admin_listing_owners()
 RETURNS TABLE(id uuid, email text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT u.id, u.email::text
  FROM auth.users u
  WHERE public.has_role(auth.uid(), 'admin')
$function$;

REVOKE ALL ON FUNCTION public.admin_listing_owners() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_listing_owners() TO authenticated;