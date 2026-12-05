-- Monty's shop: children spend stars on hats, tops, accessories and celebration dances.
-- children.outfit now holds Monty's whole look, one item per kind, e.g.
-- 'party-hat,stripy-jumper,sunglasses,spin' (items are checked in the app, src/lib/rewards.ts). Bought outfits are
-- saved in public.rewards like earned ones. Run this once in the Supabase SQL editor after 0005.
do $$
declare c text;
begin
  for c in
    select con.conname from pg_constraint con
    where con.conrelid = 'public.children'::regclass and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%outfit%'
  loop
    execute format('alter table public.children drop constraint %I', c);
  end loop;
end $$;

alter table public.children
  add constraint children_outfit_check check (outfit ~ '^[a-z,-]{1,200}$');
