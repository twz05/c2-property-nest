ALTER TYPE public.membership_plan ADD VALUE IF NOT EXISTS 'connect';
ALTER TYPE public.membership_plan ADD VALUE IF NOT EXISTS 'pro_insights';
ALTER TYPE public.membership_plan ADD VALUE IF NOT EXISTS 'seller_professional';
ALTER TYPE public.membership_plan ADD VALUE IF NOT EXISTS 'seller_unlimited';
ALTER TYPE public.membership_plan ADD VALUE IF NOT EXISTS 'professional_directory';

ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS expires_at timestamptz;