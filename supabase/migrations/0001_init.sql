-- Monty MVP schema: the eight tables from the spec, plus row-level security.
-- Only parents have logins (Supabase auth). Children are profiles under a parent.

create table public.parents (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text,
  consent_given_at timestamptz,
  pin_hash text,
  plan text check (plan in ('yearly', 'monthly')),
  trial_started_at timestamptz,
  stripe_customer_id text,
  subscription_status text not null default 'none'
    check (subscription_status in ('none', 'trialing', 'active', 'cancelled')),
  created_at timestamptz not null default now()
);

create table public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents (id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 20),
  school_year smallint not null check (school_year between 1 and 3),
  avatar text not null check (avatar in ('blue', 'green', 'pink', 'purple')),
  placed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Content. Question templates live in code (src/lib/content); these tables hold
-- the catalogue and the teacher sign-off record.
create table public.skills (
  id text primary key,
  world text not null,
  year smallint not null,
  name text not null,
  curriculum_ref text not null,
  unlock_order smallint not null
);

create table public.question_templates (
  id text primary key,
  skill_id text not null references public.skills (id),
  difficulty smallint not null check (difficulty between 1 and 5),
  template text,
  visual_model text,
  hint_steps jsonb,
  common_mistakes jsonb,
  approved_by text
);

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children (id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  stars_earned int not null default 0,
  questions_answered int not null default 0
);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children (id) on delete cascade,
  template_id text not null,
  session_id uuid not null references public.sessions (id) on delete cascade,
  numbers_used int[] not null,
  answer_given int not null,
  is_correct boolean not null,
  hints_used smallint not null default 0,
  mistake_tag text,
  created_at timestamptz not null default now()
);

create table public.skill_mastery (
  child_id uuid not null references public.children (id) on delete cascade,
  skill_id text not null references public.skills (id),
  mastery_pct smallint not null check (mastery_pct between 0 and 100),
  updated_at timestamptz not null default now(),
  primary key (child_id, skill_id)
);

create table public.rewards (
  child_id uuid not null references public.children (id) on delete cascade,
  reward_type text not null check (reward_type in ('sticker', 'outfit')),
  reward_id text not null,
  unlocked_at timestamptz not null default now(),
  primary key (child_id, reward_type, reward_id)
);

create index on public.children (parent_id);
create index on public.sessions (child_id, ended_at);
create index on public.attempts (child_id, created_at);

-- ───────────── Row-level security: each parent sees only their own family ─────────────
alter table public.parents enable row level security;
alter table public.children enable row level security;
alter table public.sessions enable row level security;
alter table public.attempts enable row level security;
alter table public.skill_mastery enable row level security;
alter table public.rewards enable row level security;
alter table public.skills enable row level security;
alter table public.question_templates enable row level security;

create policy "parent reads own row" on public.parents for select using (id = auth.uid());
create policy "parent creates own row" on public.parents for insert with check (id = auth.uid());
create policy "parent updates own row" on public.parents for update using (id = auth.uid());

create policy "parent manages own children" on public.children
  for all using (parent_id = auth.uid()) with check (parent_id = auth.uid());

create or replace function public.is_my_child(c uuid) returns boolean
  language sql stable security definer set search_path = public as
  $$ select exists (select 1 from children where id = c and parent_id = auth.uid()) $$;

create policy "own child sessions" on public.sessions
  for all using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy "own child attempts" on public.attempts
  for all using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy "own child mastery" on public.skill_mastery
  for all using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy "own child rewards" on public.rewards
  for all using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));

create policy "anyone signed in reads skills" on public.skills for select to authenticated using (true);
create policy "anyone signed in reads templates" on public.question_templates for select to authenticated using (true);

-- ───────────── Skills for Counting Cove and Bond Bay ─────────────
insert into public.skills (id, world, year, name, curriculum_ref, unlock_order) values
  ('cc-count-20', 'counting-cove', 1, 'Count objects to 20', 'Y1 NPV: identify and represent numbers using objects and pictorial representations', 1),
  ('cc-one-more-less', 'counting-cove', 1, 'One more and one less', 'Y1 NPV: given a number, identify one more and one less', 2),
  ('cc-tens-ones', 'counting-cove', 2, 'Tens and ones to 100', 'Y2 NPV: recognise the place value of each digit in a two-digit number (tens, ones)', 3),
  ('cc-compare', 'counting-cove', 2, 'Compare numbers to 100', 'Y2 NPV: compare and order numbers from 0 up to 100', 4),
  ('cc-hto', 'counting-cove', 3, 'Hundreds, tens and ones', 'Y3 NPV: recognise the place value of each digit in a three-digit number (hundreds, tens, ones)', 5),
  ('cc-10-100-more-less', 'counting-cove', 3, '10 or 100 more or less', 'Y3 NPV: find 10 or 100 more or less than a given number', 6),
  ('bb-bonds-10', 'bond-bay', 1, 'Bonds to 10', 'Y1 AS: represent and use number bonds and related subtraction facts within 20', 1),
  ('bb-bridge-10', 'bond-bay', 1, 'Adding through 10', 'Y1 AS: add and subtract one-digit and two-digit numbers to 20, including zero', 2),
  ('bb-bonds-20', 'bond-bay', 1, 'Bonds to 20', 'Y1 AS: represent and use number bonds and related subtraction facts within 20', 3),
  ('bb-tens-100', 'bond-bay', 2, 'Tens that make 100', 'Y2 AS: recall and use addition and subtraction facts to 20 fluently, and derive and use related facts up to 100', 4),
  ('bb-bonds-100', 'bond-bay', 3, 'Bonds to 100', 'Y3 AS: add and subtract numbers mentally', 5);
