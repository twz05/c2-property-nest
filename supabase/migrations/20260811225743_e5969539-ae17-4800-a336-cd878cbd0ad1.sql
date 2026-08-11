CREATE OR REPLACE FUNCTION public.guard_profile_admin_fields()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- trusted server-side context (service role / migrations) has no auth.uid()
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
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