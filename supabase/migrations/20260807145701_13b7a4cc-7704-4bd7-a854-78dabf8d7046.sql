-- Demo/seed listings have no owner account yet.
ALTER TABLE public.properties ALTER COLUMN owner_id DROP NOT NULL;