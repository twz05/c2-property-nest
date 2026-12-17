-- Phase 1: Founding Partner priority, Discreet/Off-Market Mode, NDA acceptances, and Calculator Lead Magnet

-- 1. Founding Partner flag on service_providers
alter table public.service_providers
  add column if not exists is_founding_partner boolean not null default false;

create index if not exists idx_service_providers_founding_partner
  on public.service_providers (is_founding_partner desc, featured desc, company_name asc);

-- 2. Discreet / Off-Market Mode flag on properties
alter table public.properties
  add column if not exists is_discreet boolean not null default false;

-- 3. 1-click Digital NDA acceptances for discreet listings
create table if not exists public.nda_acceptances (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  accepted_at timestamptz not null default now(),
  unique (property_id, user_id)
);

alter table public.nda_acceptances enable row level security;

drop policy if exists "Users can view their own NDA acceptances" on public.nda_acceptances;
create policy "Users can view their own NDA acceptances"
  on public.nda_acceptances
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can record their own NDA acceptances" on public.nda_acceptances;
create policy "Users can record their own NDA acceptances"
  on public.nda_acceptances
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- 4. AI Deal Calculator email lead magnet table
create table if not exists public.calculator_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  inputs jsonb,
  results jsonb,
  source text not null default 'deal-calculator',
  created_at timestamptz not null default now()
);

alter table public.calculator_leads enable row level security;

drop policy if exists "Anyone can submit a calculator lead" on public.calculator_leads;
create policy "Anyone can submit a calculator lead"
  on public.calculator_leads
  for insert
  to anon, authenticated
  with check (length(trim(email)) > 3 and position('@' in email) > 1);

drop policy if exists "Admins can read calculator leads" on public.calculator_leads;
create policy "Admins can read calculator leads"
  on public.calculator_leads
  for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles
      where user_roles.user_id = auth.uid()
        and user_roles.role = 'admin'
    )
  );
