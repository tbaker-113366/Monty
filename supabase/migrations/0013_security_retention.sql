-- Security tidy-ups from Supabase's security checker, and keeping data only as long as it's needed.

-- ───────────── Helper functions: not callable by signed-out visitors ─────────────
-- Row-level security calls these for signed-in users, so `authenticated` keeps them.
revoke execute on function public.is_my_child(uuid) from public, anon;
revoke execute on function public.is_my_task(uuid) from public, anon;
revoke execute on function public.is_task_for_my_child(uuid) from public, anon;
grant execute on function public.is_my_child(uuid) to authenticated;
grant execute on function public.is_my_task(uuid) to authenticated;
grant execute on function public.is_task_for_my_child(uuid) to authenticated;
-- list_sponsors() stays open to everyone: it is the public sponsors page.

alter function public.protect_billing_fields() set search_path = public;
alter function public.bump_voice_usage(uuid) set search_path = public;

-- ───────────── Keeping data only as long as it's needed ─────────────
-- An account nobody has used for 23 months gets an email; 30 days later, still unused, it is deleted.
alter table public.parents add column if not exists deletion_warned_at timestamptz;
comment on column public.parents.deletion_warned_at is 'When we emailed that this unused account will be deleted. Cleared when it is used again.';

/**
 * Clears out what's no longer needed. Run daily by the tidy-up function. Returns the logo files
 * of deleted gifts, for the function to remove from storage.
 *   - school enquiries after 12 months;
 *   - gifts never paid for (left at checkout) after 90 days;
 *   - the daily voice-clip counters after 60 days.
 */
create or replace function public.tidy_old_data() returns setof text
  language plpgsql security definer set search_path = public as
$$
begin
  delete from school_enquiries where created_at < now() - interval '12 months';
  delete from voice_usage where day < current_date - 60;
  return query
    delete from donations
     where status in ('pending', 'abandoned') and created_at < now() - interval '90 days'
    returning logo_path;
end;
$$;

/**
 * Parents' accounts by when the family last used Monty: the latest of signing in, setting up and any
 * child's game (a child plays on the parent's sign-in, which can last for months without a new one).
 */
create or replace function public.account_activity(p_before timestamptz) returns table (
  id uuid, email text, last_active timestamptz, deletion_warned_at timestamptz
)
  language sql stable security definer set search_path = public, auth as
$$
  select p.id, p.email, a.last_active, p.deletion_warned_at
    from parents p
    join auth.users u on u.id = p.id
    cross join lateral (
      select greatest(u.created_at, u.last_sign_in_at, p.created_at,
                      (select max(s.started_at) from sessions s join children c on c.id = s.child_id where c.parent_id = p.id)) as last_active
    ) a
   where a.last_active < p_before or p.deletion_warned_at is not null
   order by a.last_active
   limit 500
$$;

-- Only the service role (the tidy-up function) runs these.
revoke all on function public.tidy_old_data() from public, anon, authenticated;
revoke all on function public.account_activity(timestamptz) from public, anon, authenticated;
grant execute on function public.tidy_old_data() to service_role;
grant execute on function public.account_activity(timestamptz) to service_role;
