CREATE TYPE public.membership_plan AS ENUM ('free', 'starter', 'professional', 'complimentary');

ALTER TABLE public.profiles
  ADD COLUMN membership public.membership_plan NOT NULL DEFAULT 'free',
  ADD COLUMN membership_expires_at timestamptz,
  ADD COLUMN admin_notes text;

CREATE POLICY "admins update any profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admins read all roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admins grant roles" ON public.user_roles
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admins revoke roles" ON public.user_roles
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

GRANT INSERT, DELETE ON public.user_roles TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_list_members()
RETURNS TABLE (
  id uuid,
  email text,
  full_name text,
  organisation text,
  phone text,
  account_type public.account_type,
  membership public.membership_plan,
  membership_expires_at timestamptz,
  verified boolean,
  admin_notes text,
  roles text[],
  last_sign_in_at timestamptz,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.id,
    u.email::text,
    p.full_name,
    p.organisation,
    p.phone,
    p.account_type,
    p.membership,
    p.membership_expires_at,
    p.verified,
    p.admin_notes,
    COALESCE(ARRAY(SELECT r.role::text FROM public.user_roles r WHERE r.user_id = p.id ORDER BY r.role::text), '{}'::text[]),
    u.last_sign_in_at,
    p.created_at
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  WHERE public.has_role(auth.uid(), 'admin')
  ORDER BY p.created_at DESC
$$;

REVOKE ALL ON FUNCTION public.admin_list_members() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_members() TO authenticated;