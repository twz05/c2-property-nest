CREATE OR REPLACE FUNCTION public.guard_profile_admin_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;
  NEW.membership := OLD.membership;
  NEW.membership_expires_at := OLD.membership_expires_at;
  NEW.verified := OLD.verified;
  NEW.account_type := OLD.account_type;
  NEW.admin_notes := OLD.admin_notes;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_guard_admin_fields ON public.profiles;
CREATE TRIGGER profiles_guard_admin_fields
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.guard_profile_admin_fields();

CREATE OR REPLACE FUNCTION public.guard_property_admin_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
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

  -- editing a live listing sends it back for re-review
  IF OLD.status = 'published' AND NEW.status = 'published' THEN
    NEW.status := 'pending';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS properties_guard_admin_fields ON public.properties;
CREATE TRIGGER properties_guard_admin_fields
BEFORE UPDATE ON public.properties
FOR EACH ROW EXECUTE FUNCTION public.guard_property_admin_fields();