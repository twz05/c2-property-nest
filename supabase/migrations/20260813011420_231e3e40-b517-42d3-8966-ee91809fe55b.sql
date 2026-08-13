-- 1. Lock down SECURITY DEFINER functions that clients must never call directly
REVOKE ALL ON FUNCTION public.enforce_listing_allowance() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enquiry_to_message() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_profile_admin_fields() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_property_admin_fields() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_provider_admin_fields() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.has_active_subscription(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.can_access_enquiry(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.founding_slots_used() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.founding_slots_used() TO authenticated;
REVOKE ALL ON FUNCTION public.admin_list_members() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_listing_owners() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;

-- 2. Profile guard also on INSERT (column-level protection for non-admins)
CREATE OR REPLACE FUNCTION public.guard_profile_admin_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.membership := 'free'::public.membership_plan;
    NEW.membership_expires_at := NULL;
    NEW.verified := false;
    NEW.admin_notes := NULL;
    IF NEW.account_type IS NULL OR NEW.account_type NOT IN ('operator'::public.account_type, 'advertiser'::public.account_type) THEN
      NEW.account_type := 'operator'::public.account_type;
    END IF;
    RETURN NEW;
  END IF;

  NEW.membership := OLD.membership;
  NEW.membership_expires_at := OLD.membership_expires_at;
  NEW.verified := OLD.verified;
  NEW.account_type := OLD.account_type;
  NEW.admin_notes := OLD.admin_notes;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS profiles_guard_admin_fields_insert ON public.profiles;
CREATE TRIGGER profiles_guard_admin_fields_insert
BEFORE INSERT ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.guard_profile_admin_fields();

-- 3. Property guard also on INSERT
CREATE OR REPLACE FUNCTION public.guard_property_admin_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.featured := false;
    NEW.is_demo := false;
    NEW.review_note := NULL;
    NEW.reviewed_at := NULL;
    NEW.reviewed_by := NULL;
    IF NEW.status IS NULL OR NEW.status NOT IN ('draft'::public.listing_status, 'pending'::public.listing_status) THEN
      NEW.status := 'pending'::public.listing_status;
    END IF;
    RETURN NEW;
  END IF;

  NEW.featured := OLD.featured;
  NEW.review_note := OLD.review_note;
  NEW.reviewed_at := OLD.reviewed_at;
  NEW.reviewed_by := OLD.reviewed_by;
  NEW.is_demo := OLD.is_demo;

  IF NEW.status IS DISTINCT FROM OLD.status
     AND NEW.status NOT IN ('draft', 'pending', 'paused', 'archived') THEN
    NEW.status := OLD.status;
  END IF;

  IF OLD.status = 'published' AND NEW.status = 'published' THEN
    NEW.status := 'pending';
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS properties_guard_admin_fields_insert ON public.properties;
CREATE TRIGGER properties_guard_admin_fields_insert
BEFORE INSERT ON public.properties
FOR EACH ROW EXECUTE FUNCTION public.guard_property_admin_fields();

-- 4. Provider guard also on INSERT
CREATE OR REPLACE FUNCTION public.guard_provider_admin_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.featured := false;
    IF NEW.status IS NULL OR NEW.status NOT IN ('draft'::public.directory_status, 'pending'::public.directory_status) THEN
      NEW.status := 'pending'::public.directory_status;
    END IF;
    RETURN NEW;
  END IF;

  NEW.featured := OLD.featured;
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status NOT IN ('draft','pending','archived') THEN
    NEW.status := OLD.status;
  END IF;
  IF OLD.status = 'published' AND NEW.status = 'published' THEN
    NEW.status := 'pending';
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS service_providers_guard_insert ON public.service_providers;
CREATE TRIGGER service_providers_guard_insert
BEFORE INSERT ON public.service_providers
FOR EACH ROW EXECUTE FUNCTION public.guard_provider_admin_fields();