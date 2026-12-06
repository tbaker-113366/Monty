-- Screen timer: a grown-up can cap how long each child plays. When the time is used up the
-- child's games rest until screen_locked_until, and Monty shows a countdown to the next unlock.
alter table public.children
  add column if not exists screen_limit_minutes smallint check (screen_limit_minutes between 5 and 240),
  add column if not exists screen_rest_minutes smallint not null default 0 check (screen_rest_minutes between 0 and 1440),
  add column if not exists screen_locked_until timestamptz,
  add column if not exists screen_window_start timestamptz;

comment on column public.children.screen_limit_minutes is 'Minutes of play before a rest. Null means no timer.';
comment on column public.children.screen_rest_minutes is 'How long the rest lasts. 0 means until midnight (a daily limit).';
comment on column public.children.screen_window_start is 'Play time counts from here (and never from before today).';

-- Time actually spent in games, kept up to date while the child plays.
alter table public.sessions
  add column if not exists seconds_played integer not null default 0 check (seconds_played between 0 and 86400);
