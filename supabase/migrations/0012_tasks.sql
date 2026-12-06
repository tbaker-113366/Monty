-- Tasks: a grown-up sets a short game on one area ("the 4 times table") and it waits on the
-- child's map until it is played. Phase 1: parents set tasks to their own children. The setter
-- role and class column are here so teachers' tasks (phase 2) use the same tables.

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  set_by uuid not null references auth.users (id) on delete cascade,
  setter_role text not null default 'parent' check (setter_role in ('parent', 'teacher')),
  -- Phase 2: set to a whole class.
  class_id uuid,
  skill_id text not null references public.skills (id),
  -- Part of the skill, e.g. {4} for just the 4 times table. Null: all of it.
  focus smallint[] check (focus is null or cardinality(focus) between 1 and 6),
  question_count smallint not null default 10 check (question_count in (5, 10, 15)),
  times smallint not null default 1 check (times between 1 and 10),
  -- Shown to grown-ups only. The child never sees a date.
  due_on date,
  closed_at timestamptz,
  created_at timestamptz not null default now()
);

-- One row per child a task is set to, with how they got on.
create table if not exists public.task_targets (
  task_id uuid not null references public.tasks (id) on delete cascade,
  child_id uuid not null references public.children (id) on delete cascade,
  plays_done smallint not null default 0 check (plays_done between 0 and 100),
  finished_at timestamptz,
  -- One entry per finished play: questions, right first time, hints, mistakes, mastery before and after.
  results jsonb not null default '[]'::jsonb check (jsonb_typeof(results) = 'array'),
  primary key (task_id, child_id)
);

create index if not exists task_targets_child on public.task_targets (child_id);
create index if not exists tasks_set_by on public.tasks (set_by);

-- The round a task was played in, if any.
alter table public.sessions add column if not exists task_id uuid references public.tasks (id) on delete set null;

alter table public.tasks enable row level security;
alter table public.task_targets enable row level security;

-- Helpers run as their owner so the two tables' policies don't call each other in a loop.
create or replace function public.is_task_for_my_child(t uuid) returns boolean
  language sql stable security definer set search_path = public as
  $$ select exists (select 1 from task_targets tt where tt.task_id = t and public.is_my_child(tt.child_id)) $$;

create or replace function public.is_my_task(t uuid) returns boolean
  language sql stable security definer set search_path = public as
  $$ select exists (select 1 from tasks where id = t and set_by = auth.uid()) $$;

create policy "see tasks set by me or to my children" on public.tasks
  -- set_by is checked on the row itself, so a task can be read back in the statement that creates it.
  for select using (set_by = auth.uid() or public.is_task_for_my_child(id));
create policy "parent sets tasks" on public.tasks
  for insert with check (set_by = auth.uid() and setter_role = 'parent' and class_id is null);
create policy "setter closes own tasks" on public.tasks
  for update using (set_by = auth.uid()) with check (set_by = auth.uid());
create policy "setter deletes own tasks" on public.tasks
  for delete using (set_by = auth.uid());

create policy "parent sees own children's tasks" on public.task_targets
  for select using (public.is_my_child(child_id));
create policy "parent sets own task to own child" on public.task_targets
  for insert with check (public.is_my_child(child_id) and public.is_my_task(task_id) and plays_done = 0 and finished_at is null and results = '[]'::jsonb);

-- A finished round counts one play. Run by the app while the child plays; checks the child is the
-- caller's, keeps the last 20 results and marks the task done after its last play.
create or replace function public.finish_task_play(p_task uuid, p_child uuid, p_result jsonb) returns void
  language plpgsql security definer set search_path = public as
$$
begin
  if not public.is_my_child(p_child) then
    raise exception 'not your child';
  end if;
  if jsonb_typeof(p_result) <> 'object' or length(p_result::text) > 2000 then
    raise exception 'bad result';
  end if;
  update task_targets tt
     set plays_done = tt.plays_done + 1,
         results = (select coalesce(jsonb_agg(x order by n), '[]'::jsonb)
                      from (select x, n from jsonb_array_elements(tt.results || jsonb_build_array(p_result)) with ordinality as e(x, n)
                            order by n desc limit 20) kept),
         finished_at = case when tt.plays_done + 1 >= t.times then coalesce(tt.finished_at, now()) else tt.finished_at end
    from tasks t
   where t.id = tt.task_id and tt.task_id = p_task and tt.child_id = p_child and t.closed_at is null and tt.plays_done < t.times;
end;
$$;

revoke all on function public.finish_task_play(uuid, uuid, jsonb) from public, anon;
grant execute on function public.finish_task_play(uuid, uuid, jsonb) to authenticated;
