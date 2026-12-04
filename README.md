# Monty

A gamified maths tutor for Years 1–3 (ages 5–8). Monty, a friendly maths monster, reads every question aloud, shows the maths with ten frames, counters, base-ten blocks and number lines, and never makes a child feel wrong.

This repo holds the **marketing website** (`/`) and the **app** (`/app`), a touch-first installable web app (PWA) for tablets and phones.

## Status: Phase 2 (Play loop) of the 8-week MVP plan

Phase 2 added:

- **Visual hints that change the picture at each step.** Counters slide across to make 10, number-line jumps draw themselves, base-ten blocks count on, a place-value chart compares tens first, and the walkthrough ends on a sum such as `10 + 3 = 13`. Every template has a picture for hint 1, hint 2 and the walkthrough.
- **A soft chime** for correct answers (made in the browser, no audio files). There is no sound for wrong answers.
- **Recent answers in the parent area:** each answer, hints used and the likely mistake in plain English, plus the top mistake patterns.
- **Content review page** at `/app/content-review`: every template with an example, its curriculum reference, answer tiles with their mistake tags, and the picture and words at each hint step. Use it for teacher sign-off.
- Reads Supabase keys added by the Vercel integration (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) as well as `VITE_` names.

### Phase 1 (Foundations)

| Built | Where |
| --- | --- |
| Marketing site: hero, how it works, how Monty talks, worlds, Sunday report, privacy, pricing | `src/pages/marketing` |
| Parent setup in 5 steps: account, privacy consent, add child (up to 3), 14-day trial choice, parent PIN, all set | `src/pages/onboarding` |
| Who's playing, world map with 7 islands (Counting Cove and Bond Bay playable), today's lamp, stars | `src/pages/play` |
| First-session warm-up that places each child on each world's skill ladder | `src/lib/engine.ts` (`Warmup`) |
| Daily sessions of 8 questions: new skill plus review, hints, walkthrough then a similar question, 3/2/1 stars, break after 10 minutes | `src/pages/play/Game.tsx` |
| Monty's voice v1: device text-to-speech with a UK voice, swappable for recorded audio | `src/lib/voice` |
| 13 question templates over 11 National Curriculum skills (Years 1–3 number), each wrong answer tagged with the mistake it usually means | `src/lib/content` |
| Parent area behind the PIN: progress per skill, sound, sign out, delete all data | `src/pages/parent` |
| Supabase schema with row-level security | `supabase/migrations/0001_init.sql` |

**Not yet:** payment (Stripe, Phase 3), the weekly report email and AI mistake-spotting (Phase 3), stickers and outfits (Phase 3), the other five worlds (Phase 4). All question templates are drafts (`approvedBy: null`) until a primary teacher signs them off.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173 for the marketing site, or http://localhost:5173/app for the app.

With no `.env`, the app runs in **demo mode**: the parent account and all progress are saved in that browser only. That is enough to try Monty at home.

## Connect Supabase (accounts that work across devices)

1. Create a project at supabase.com.
2. In the SQL editor, run `supabase/migrations/0001_init.sql`.
3. Copy `.env.example` to `.env` and fill in the project URL and anon key (Settings → API). On Vercel, the Supabase integration adds these for you; redeploy after adding it.
4. For Google sign-in, add a Google OAuth client under Authentication → Providers. Apple sign-in needs an Apple Developer account.
5. Add your site URL plus `/app/setup` to Authentication → URL Configuration → Redirect URLs.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm test` | Content and engine tests (every template checked across 500 seeds) |
| `npm run build` | Type-check and production build into `dist/` |
| `npm run lint` | oxlint |

## Deploying

`dist/` is a static single-page app. `vercel.json` (Vercel) and `public/_redirects` (Netlify) send every app route to `index.html`, so `/app/...` pages load on refresh. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the host's environment variables.

## How the pieces fit

- **Content** (`src/lib/content`): worlds, skills and question templates. A template generates new numbers each time, the answer tiles, a mistake tag for each wrong tile, two hint steps and a walkthrough. All of Monty's words are fixed text with numbers slotted in. Nothing a child hears is generated live.
- **Engine** (`src/lib/engine.ts`): mastery (0–100 per skill, mastered at 80), session planning, world unlocking, stars and warm-up placement. Pure functions, unit-tested.
- **Data** (`src/lib/data`): one `DataStore` interface with two back ends, Supabase or this device.
