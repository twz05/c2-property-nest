ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS first_name text,
  ADD COLUMN IF NOT EXISTS last_name text;

UPDATE public.profiles
SET first_name = COALESCE(first_name, NULLIF(split_part(trim(full_name), ' ', 1), '')),
    last_name = COALESCE(last_name, NULLIF(trim(substring(trim(full_name) from position(' ' in trim(full_name)) + 1)), ''))
WHERE full_name IS NOT NULL;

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

  INSERT INTO public.profiles (id, full_name, first_name, last_name, organisation, phone, account_type)
  VALUES (
    NEW.id,
    v_full,
    v_first,
    v_last,
    NEW.raw_user_meta_data->>'organisation',
    NEW.raw_user_meta_data->>'phone',
    COALESCE((NEW.raw_user_meta_data->>'account_type')::public.account_type, 'operator')
  );

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, COALESCE((NEW.raw_user_meta_data->>'account_type')::text, 'operator')::public.app_role)
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END; $function$;

DROP FUNCTION IF EXISTS public.admin_list_members();

CREATE FUNCTION public.admin_list_members()
 RETURNS TABLE (
   id uuid,
   email text,
   first_name text,
   last_name text,
   full_name text,
   organisation text,
   phone text,
   account_type public.account_type,
   membership public.membership_plan,
   membership_expires_at timestamptz,
   admin_notes text,
   verified boolean,
   is_admin boolean,
   created_at timestamptz,
   last_sign_in_at timestamptz
 )
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  WHERE public.has_role(auth.uid(), 'admin')
  ORDER BY p.created_at DESC
$function$;