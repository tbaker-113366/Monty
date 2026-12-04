-- Phase 4: the pilot. All seven worlds, weekly parent check-ins, and the go/no-go numbers.
-- Run this once in the Supabase SQL editor after 0002.

-- ───────────── Skills for the five new worlds ─────────────
insert into public.skills (id, world, year, name, curriculum_ref, unlock_order) values
  ('pp-add-20', 'plus-peaks', 1, 'Adding within 20', 'Y1 AS: add and subtract one-digit and two-digit numbers to 20, including zero', 1),
  ('pp-sub-20', 'plus-peaks', 1, 'Taking away within 20', 'Y1 AS: add and subtract one-digit and two-digit numbers to 20, including zero', 2),
  ('pp-add-tens', 'plus-peaks', 2, 'Adding tens', 'Y2 AS: add and subtract numbers mentally, including a two-digit number and tens', 3),
  ('pp-add-ones', 'plus-peaks', 2, 'Adding ones past a ten', 'Y2 AS: add and subtract numbers mentally, including a two-digit number and ones', 4),
  ('pp-sub-tens-3d', 'plus-peaks', 3, 'Taking away tens from 3-digit numbers', 'Y3 AS: add and subtract numbers mentally, including a three-digit number and tens', 5),
  ('tt-groups', 'times-town', 1, 'Equal groups', 'Y1 MD: solve one-step problems involving multiplication and division, by calculating the answer using concrete objects, pictorial representations and arrays', 1),
  ('tt-tables-2-5-10', 'times-town', 2, '2, 5 and 10 times tables', 'Y2 MD: recall and use multiplication and division facts for the 2, 5 and 10 multiplication tables', 2),
  ('tt-share', 'times-town', 2, 'Sharing equally', 'Y2 MD: calculate mathematical statements for multiplication and division within the multiplication tables', 3),
  ('tt-tables-3-4-8', 'times-town', 3, '3, 4 and 8 times tables', 'Y3 MD: recall and use multiplication and division facts for the 3, 4 and 8 multiplication tables', 4),
  ('ff-half', 'fraction-falls', 1, 'Halves', 'Y1 F: recognise, find and name a half as one of two equal parts of an object, shape or quantity', 1),
  ('ff-quarter', 'fraction-falls', 1, 'Quarters', 'Y1 F: recognise, find and name a quarter as one of four equal parts of an object, shape or quantity', 2),
  ('ff-name', 'fraction-falls', 2, 'Naming fractions of shapes', 'Y2 F: recognise, find, name and write fractions 1/3, 1/4, 2/4 and 3/4 of a length, shape, set of objects or quantity', 3),
  ('ff-of-amount', 'fraction-falls', 3, 'Fractions of amounts', 'Y3 F: recognise, find and write fractions of a discrete set of objects: unit fractions and non-unit fractions with small denominators', 4),
  ('co-coins', 'coin-castle', 1, 'Counting coins', 'Y1 M: recognise and know the value of different denominations of coins and notes', 1),
  ('co-total', 'coin-castle', 2, 'Adding up coins', 'Y2 M: recognise and use symbols for pounds (£) and pence (p); combine amounts to make a particular value', 2),
  ('co-change', 'coin-castle', 3, 'Change from £1', 'Y3 M: add and subtract amounts of money to give change, using both £ and p in practical contexts', 3),
  ('ci-oclock-half', 'clock-island', 1, 'O''clock and half past', 'Y1 M: tell the time to the hour and half past the hour and draw the hands on a clock face to show these times', 1),
  ('ci-quarter', 'clock-island', 2, 'Quarter past and quarter to', 'Y2 M: tell and write the time to five minutes, including quarter past/to the hour', 2),
  ('ci-five-minutes', 'clock-island', 2, 'Time to 5 minutes', 'Y2 M: tell and write the time to five minutes, including quarter past/to the hour', 3),
  ('ci-duration', 'clock-island', 3, 'How long it takes', 'Y3 M: compare durations of events', 4)
on conflict (id) do update set
  world = excluded.world, year = excluded.year, name = excluded.name,
  curriculum_ref = excluded.curriculum_ref, unlock_order = excluded.unlock_order;

-- ───────────── Pilot families ─────────────
-- Set by the join-pilot function when a family uses the pilot code: free access, no Stripe.
alter table public.parents add column if not exists pilot boolean not null default false;

create or replace function public.protect_billing_fields() returns trigger
  language plpgsql as
$$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    new.plan := old.plan;
    new.trial_started_at := old.trial_started_at;
    new.stripe_customer_id := old.stripe_customer_id;
    new.subscription_status := old.subscription_status;
    new.pilot := old.pilot;
  end if;
  return new;
end
$$;

-- ───────────── Weekly check-in from parents ─────────────
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents (id) on delete cascade,
  week_start date not null,
  rating smallint check (rating between 1 and 5),
  would_pay text check (would_pay in ('yes', 'maybe', 'no')),
  comment text check (char_length(comment) <= 2000),
  created_at timestamptz not null default now(),
  unique (parent_id, week_start)
);
alter table public.feedback enable row level security;
create policy "parent manages own feedback" on public.feedback
  for all using (parent_id = auth.uid()) with check (parent_id = auth.uid());

-- ───────────── Go/no-go numbers ─────────────
-- In their own schema, which the app's API doesn't expose: read them in the SQL editor.
create schema if not exists pilot;
revoke all on schema pilot from anon, authenticated;

-- Days each family played, per week (Monday start, UK time). A family counts a day
-- if any of its children finished a game that day.
create or replace view pilot.family_weeks as
with days as (
  select distinct c.parent_id,
    (s.ended_at at time zone 'Europe/London')::date as day
  from public.sessions s
  join public.children c on c.id = s.child_id
  where s.ended_at is not null
)
select parent_id, date_trunc('week', day)::date as week_start, count(*) as days_played
from days
group by parent_id, date_trunc('week', day);

-- Per week: active families, share playing 4+ days, and the "would pay" answers.
create or replace view pilot.weekly_gate as
with families as (
  select id as parent_id, created_at from public.parents where pilot or subscription_status in ('trialing', 'active')
),
weeks as (
  select distinct week_start from pilot.family_weeks
)
select
  w.week_start,
  count(distinct f.parent_id) as families,
  count(distinct fw.parent_id) filter (where fw.days_played >= 4) as played_4_plus_days,
  round(100.0 * count(distinct fw.parent_id) filter (where fw.days_played >= 4) / nullif(count(distinct f.parent_id), 0)) as pct_4_plus_days,
  count(distinct fb.parent_id) as check_ins,
  count(distinct fb.parent_id) filter (where fb.would_pay = 'yes') as would_pay_yes,
  round(100.0 * count(distinct fb.parent_id) filter (where fb.would_pay = 'yes') / nullif(count(distinct fb.parent_id), 0)) as pct_would_pay,
  round(avg(fb.rating), 1) as avg_rating
from weeks w
join families f on f.created_at < w.week_start + 7
left join pilot.family_weeks fw on fw.parent_id = f.parent_id and fw.week_start = w.week_start
left join public.feedback fb on fb.parent_id = f.parent_id and fb.week_start = w.week_start
group by w.week_start
order by w.week_start;

-- The gate over the whole pilot. Go if both are met:
-- at least 50% of families play 4+ days a week (on average), and at least 20% would pay.
create or replace view pilot.gate as
-- Average days a week since the family joined (weeks with no play count as 0).
with per_family as (
  select f.id as parent_id,
    coalesce(sum(fw.days_played), 0)::numeric
      / greatest(1, floor(extract(epoch from now() - f.created_at) / 604800)) as avg_days_per_week,
    (select fb.would_pay from public.feedback fb where fb.parent_id = f.id order by fb.week_start desc limit 1) as latest_would_pay
  from public.parents f
  left join pilot.family_weeks fw on fw.parent_id = f.id
  where f.pilot or f.subscription_status in ('trialing', 'active')
  group by f.id
)
select
  count(*) as families,
  round(100.0 * count(*) filter (where avg_days_per_week >= 4) / nullif(count(*), 0)) as pct_play_4_plus_days,
  round(100.0 * count(*) filter (where latest_would_pay = 'yes') / nullif(count(*) filter (where latest_would_pay is not null), 0)) as pct_would_pay,
  count(*) filter (where latest_would_pay is not null) as families_answered,
  case
    when count(*) filter (where avg_days_per_week >= 4) >= 0.5 * count(*)
     and count(*) filter (where latest_would_pay = 'yes') >= 0.2 * nullif(count(*) filter (where latest_would_pay is not null), 0)
    then 'GO' else 'NOT YET'
  end as decision
from per_family;
