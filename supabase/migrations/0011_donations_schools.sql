-- Monty is free: it's paid for by gifts. Companies and people give through Stripe Checkout, and
-- companies can choose to be thanked on the public sponsors page once Monty's team approves them.
-- Schools ask for Monty through an enquiry form. Only the edge functions (service role) read or
-- write these tables; the sponsors page reads approved sponsors through list_sponsors().

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  frequency text not null check (frequency in ('once', 'monthly')),
  amount_pence integer not null check (amount_pence between 100 and 2500000),
  currency text not null default 'gbp',
  donor_type text not null check (donor_type in ('company', 'person')),
  -- Show on the sponsors page (companies only, after approval).
  show_publicly boolean not null default false,
  contact_name text not null check (char_length(contact_name) between 1 and 120),
  contact_email text not null check (char_length(contact_email) between 3 and 254),
  company_name text check (char_length(company_name) <= 120),
  website text check (char_length(website) <= 200),
  logo_path text,
  message text check (char_length(message) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'paid', 'ended', 'abandoned')),
  stripe_session_id text unique,
  stripe_subscription_id text,
  paid_at timestamptz,
  ended_at timestamptz,
  approved_at timestamptz,
  declined_at timestamptz,
  thanked_at timestamptz
);
alter table public.donations enable row level security;
create index if not exists donations_subscription on public.donations (stripe_subscription_id);

create table if not exists public.school_enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  school_name text not null check (char_length(school_name) between 1 and 160),
  town text check (char_length(town) <= 120),
  contact_name text not null check (char_length(contact_name) between 1 and 120),
  role text check (char_length(role) <= 80),
  email text not null check (char_length(email) between 3 and 254),
  pupils integer check (pupils between 1 and 5000),
  year_groups text[] not null default '{}',
  message text check (char_length(message) <= 2000),
  status text not null default 'new' check (status in ('new', 'replied', 'set-up', 'closed'))
);
alter table public.school_enquiries enable row level security;

-- Logos for the sponsors page. Public to read; only the donate function uploads.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sponsor-logos', 'sponsor-logos', true, 400000, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

-- The public sponsors page: approved companies that chose to be shown, with live gifts.
-- One row per company; the tier comes from a year's giving (a monthly gift counts 12 times).
create or replace function public.list_sponsors()
returns table (name text, website text, logo_path text, tier text, monthly boolean, since date)
language sql stable security definer set search_path = public as $$
  with live as (
    select *, lower(trim(company_name)) as key
    from donations
    where donor_type = 'company' and show_publicly and approved_at is not null and declined_at is null
      and status = 'paid' and company_name is not null
      and (frequency = 'monthly' or paid_at > now() - interval '12 months')
  ), grouped as (
    select key,
      (array_agg(company_name order by paid_at desc))[1] as name,
      (array_agg(website order by paid_at desc) filter (where website is not null))[1] as website,
      (array_agg(logo_path order by paid_at desc) filter (where logo_path is not null))[1] as logo_path,
      sum(case when frequency = 'monthly' then amount_pence * 12 else amount_pence end) as yearly,
      bool_or(frequency = 'monthly') as monthly,
      min(paid_at)::date as since
    from live group by key
  )
  select name, website, logo_path,
    case when yearly >= 100000 then 'champion' when yearly >= 25000 then 'partner' else 'friend' end,
    monthly, since
  from grouped
  order by yearly desc, since asc;
$$;
revoke all on function public.list_sponsors() from public;
grant execute on function public.list_sponsors() to anon, authenticated;
