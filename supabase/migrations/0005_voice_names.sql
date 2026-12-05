-- Monty says the child's nickname in the ElevenLabs voice. Clips with a name are kept in a
-- private bucket, one folder per parent, and are only ever played through short-lived links
-- made by the `voice` function. Run this once in the Supabase SQL editor after 0004.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('voice-private', 'voice-private', false, 1048576, array['audio/mpeg'])
on conflict (id) do update set public = false, file_size_limit = 1048576, allowed_mime_types = array['audio/mpeg'];
-- No storage policies: only the service role (the function) can read or write it.
