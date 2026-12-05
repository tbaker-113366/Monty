-- Monty's ElevenLabs voice: each child's chosen voice, a public bucket of audio clips,
-- and a daily cap on new clips. Run this once in the Supabase SQL editor after 0003.

alter table public.children
  add column if not exists voice text not null default 'girl'
  check (voice in ('girl', 'boy'));

-- Clips of Monty's fixed lines. Public to read (they hold no personal data: names are never
-- sent); only the `voice` edge function (service role) writes them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('voice', 'voice', true, 1048576, array['audio/mpeg'])
on conflict (id) do update set public = true, file_size_limit = 1048576, allowed_mime_types = array['audio/mpeg'];

-- New clips made per parent per day, so one account can't use up the ElevenLabs allowance.
create table if not exists public.voice_usage (
  parent_id uuid not null references public.parents (id) on delete cascade,
  day date not null default (now() at time zone 'Europe/London')::date,
  clips integer not null default 0,
  primary key (parent_id, day)
);
alter table public.voice_usage enable row level security; -- no policies: server only

create or replace function public.bump_voice_usage(p_parent uuid) returns integer
  language sql as
$$
  insert into public.voice_usage as u (parent_id, day, clips)
  values (p_parent, (now() at time zone 'Europe/London')::date, 1)
  on conflict (parent_id, day) do update set clips = u.clips + 1
  returning u.clips;
$$;

revoke execute on function public.bump_voice_usage(uuid) from public, anon, authenticated;
