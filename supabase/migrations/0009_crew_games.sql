-- New skills for the crew's games (Crab Hop, Castle Treasury, Ember's Lava Lab, River of Tenths,
-- Jungle Builder, Roman and 24-hour time), plus first Year 1 skills on Tally Dunes and Share Volcano so
-- Year 1 children get Year 1 work there. Progress (skill_mastery) refers to skills by id, so each needs
-- a row here. Run once after 0008.
insert into public.skills (id, world, year, name, curriculum_ref, unlock_order) values
  ('cc-count-100', 'counting-cove', 1, 'Counting to 100, forwards and back', 'Y1 NPV: count to and across 100, forwards and backwards, beginning with 0 or 1, or from any given number; read and write numbers to 100 in numerals and words', 3),
  ('ff-tenths', 'fraction-falls', 3, 'Counting in tenths', 'Y3 F: count up and down in tenths; recognise that tenths arise from dividing an object into 10 equal parts', 5),
  ('ff-compare-add', 'fraction-falls', 3, 'Comparing and adding fractions', 'Y3 F: compare and order unit fractions, and fractions with the same denominators; add and subtract fractions with the same denominator within one whole', 6),
  ('co-column', 'coin-castle', 3, 'Column adding and taking away', 'Y3 AS: add and subtract numbers with up to three digits, using formal written methods of columnar addition and subtraction; estimate the answer and use inverse operations to check', 4),
  ('ci-roman-24h', 'clock-island', 3, 'Roman numerals and 24-hour time', 'Y3 M: tell and write the time from an analogue clock, including using Roman numerals from I to XII, and 12-hour and 24-hour clocks', 5),
  ('mj-perimeter', 'measure-jungle', 3, 'Perimeter', 'Y3 M: measure the perimeter of simple 2-D shapes', 5),
  ('td-sort-count', 'tally-dunes', 1, 'Sorting and counting', 'Y1 NPV: identify and represent numbers using objects and pictorial representations; use the language of equal to, more than, less than (fewer), most, least', 0),
  ('sv-share-out', 'share-volcano', 1, 'Sharing out', 'Y1 MD: solve one-step problems involving division, by calculating the answer using concrete objects and pictorial representations', 0),
  ('sv-split-multiply', 'share-volcano', 3, 'Two-digit times and divide', 'Y3 MD: write and calculate mathematical statements for multiplication and division using the tables they know, including for two-digit numbers times one-digit numbers, using mental and progressing to formal written methods', 5)
on conflict (id) do update set world = excluded.world, year = excluded.year, name = excluded.name,
  curriculum_ref = excluded.curriculum_ref, unlock_order = excluded.unlock_order;

-- Counting to 100 comes before tens and ones on Counting Cove.
update public.skills set unlock_order = 4 where id = 'cc-tens-ones';
update public.skills set unlock_order = 5 where id = 'cc-compare';
update public.skills set unlock_order = 6 where id = 'cc-hto';
update public.skills set unlock_order = 7 where id = 'cc-10-100-more-less';
