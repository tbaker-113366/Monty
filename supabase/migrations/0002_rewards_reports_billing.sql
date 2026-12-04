-- Phase 3: Monty's outfits, the Sunday report, and Stripe billing.
-- Run this once in the Supabase SQL editor after 0001 (do not run 0001 again).

-- ───────────── Outfits (cosmetic, chosen by the child) ─────────────
alter table public.children
  add column if not exists outfit text not null default 'none'
  check (outfit in ('none', 'grad-cap', 'crown'));

-- ───────────── Parent email preference ─────────────
alter table public.parents
  add column if not exists report_emails boolean not null default true;

-- Billing fields are written only by the Stripe webhook (service role), never the browser,
-- so a parent can't mark their own account as paid.
create or replace function public.protect_billing_fields() returns trigger
  language plpgsql as
$$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    new.plan := old.plan;
    new.trial_started_at := old.trial_started_at;
    new.stripe_customer_id := old.stripe_customer_id;
    new.subscription_status := old.subscription_status;
  end if;
  return new;
end
$$;

drop trigger if exists protect_billing_fields on public.parents;
create trigger protect_billing_fields before update on public.parents
  for each row execute function public.protect_billing_fields();

-- ───────────── Weekly reports ─────────────
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children (id) on delete cascade,
  week_start date not null,
  -- Numbers and skill names only (see supabase/functions/_shared/report.ts).
  facts jsonb not null,
  summary text not null,
  summary_source text not null check (summary_source in ('ai', 'template')),
  emailed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (child_id, week_start)
);

alter table public.reports enable row level security;

-- Parents read their children's reports; only the weekly-report function writes them.
create policy "parent reads own child reports" on public.reports
  for select using (public.is_my_child(child_id));
