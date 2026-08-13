CREATE OR REPLACE FUNCTION public.founding_slots_used()
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*)::int
  FROM public.properties p
  WHERE p.is_demo = false
    AND p.status <> 'draft'
    AND NOT EXISTS (
      SELECT 1 FROM public.listing_payments lp
      WHERE lp.property_id = p.id AND lp.status = 'paid'
    )
$$;

GRANT EXECUTE ON FUNCTION public.founding_slots_used() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.enforce_listing_allowance()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_plan public.membership_plan;
  v_used int;
BEGIN
  -- trusted contexts (service role, migrations) and admins are unrestricted
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  -- only care about a listing leaving draft
  IF NEW.status = 'draft' OR (TG_OP = 'UPDATE' AND OLD.status <> 'draft') THEN
    RETURN NEW;
  END IF;

  -- paid for this specific listing
  IF EXISTS (
    SELECT 1 FROM public.listing_payments lp
    WHERE lp.property_id = NEW.id AND lp.status = 'paid'
  ) THEN
    RETURN NEW;
  END IF;

  -- unlimited-listing plans
  SELECT membership INTO v_plan FROM public.profiles WHERE id = auth.uid();
  IF v_plan IN ('seller_unlimited', 'complimentary') THEN
    RETURN NEW;
  END IF;

  -- founding launch offer: first 100 free listings site-wide
  v_used := public.founding_slots_used();
  IF v_used < 100 THEN
    RETURN NEW;
  END IF;

  RAISE EXCEPTION 'Free founding listings are all used. Payment is required to publish this listing.';
END;
$$;

DROP TRIGGER IF EXISTS properties_enforce_listing_allowance ON public.properties;
CREATE TRIGGER properties_enforce_listing_allowance
BEFORE INSERT OR UPDATE ON public.properties
FOR EACH ROW EXECUTE FUNCTION public.enforce_listing_allowance();