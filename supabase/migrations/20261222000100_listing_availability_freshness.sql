-- Listing availability freshness, owner confirmation, stale review, and first_published_at tracking
-- Extends public.properties in place; retains all records and enquiries.

do $$
begin
  if not exists (select 1 from pg_type where typname = 'availability_status') then
    create type public.availability_status as enum (
      'available',
      'under_offer',
      'let_or_sold',
      'unconfirmed'
    );
  end if;
end $$;

alter table public.properties
  add column if not exists availability_status public.availability_status not null default 'available',
  add column if not exists availability_confirmed_at timestamptz,
  add column if not exists availability_confirmed_source text,
  add column if not exists availability_reminder_sent_at timestamptz,
  add column if not exists availability_flag_reason text,
  add column if not exists first_published_at timestamptz;

-- Backfill first_published_at and availability_confirmed_at for existing published listings
update public.properties
set
  first_published_at = coalesce(first_published_at, reviewed_at, created_at),
  availability_confirmed_at = coalesce(availability_confirmed_at, reviewed_at, updated_at, created_at),
  availability_confirmed_source = coalesce(availability_confirmed_source, 'initial_publish')
where status = 'published';

-- Automatically stamp first_published_at once when a listing is first published
create or replace function public.stamp_property_first_published()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' and old.first_published_at is null and new.first_published_at is null then
    new.first_published_at := now();
  end if;
  if new.status = 'published' and new.availability_confirmed_at is null then
    new.availability_confirmed_at := now();
    new.availability_confirmed_source := coalesce(new.availability_confirmed_source, 'initial_publish');
  end if;
  return new;
end;
$$;

drop trigger if exists trg_stamp_property_first_published on public.properties;
create trigger trg_stamp_property_first_published
  before insert or update on public.properties
  for each row
  execute function public.stamp_property_first_published();

-- Helpful index for public active inventory queries and stale review checks
create index if not exists idx_properties_active_availability
  on public.properties (status, availability_status, availability_confirmed_at);

create index if not exists idx_properties_first_published_at
  on public.properties (first_published_at)
  where first_published_at is not null;

-- Stale listing review helper:
-- 1) Marks reminder_sent_at once after 30 days without confirmation (returns IDs to email).
-- 2) Marks availability_status = 'unconfirmed' after a further 7 days unanswered.
-- Never infers let_or_sold automatically.
create or replace function public.process_stale_listing_availability()
returns table (
  property_id uuid,
  action_taken text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Step 1: 7 days past unanswered reminder -> mark unconfirmed
  return query
  with unconfirmed_rows as (
    update public.properties p
    set
      availability_status = 'unconfirmed',
      availability_confirmed_source = 'reminder_timeout',
      updated_at = now()
    where p.status = 'published'
      and p.availability_status in ('available', 'under_offer')
      and p.availability_reminder_sent_at is not null
      and p.availability_reminder_sent_at <= now() - interval '7 days'
      and coalesce(p.availability_confirmed_at, p.created_at) < p.availability_reminder_sent_at
    returning p.id
  )
  select u.id, 'marked_unconfirmed'::text from unconfirmed_rows u;

  -- Step 2: 30 days without confirmation and no reminder yet -> record single reminder
  return query
  with reminded_rows as (
    update public.properties p
    set
      availability_reminder_sent_at = now(),
      updated_at = now()
    where p.status = 'published'
      and p.availability_status in ('available', 'under_offer')
      and p.availability_reminder_sent_at is null
      and coalesce(p.availability_confirmed_at, p.created_at) <= now() - interval '30 days'
    returning p.id
  )
  select r.id, 'reminder_due'::text from reminded_rows r;
end;
$$;
