# Monty

A gamified maths tutor for Years 1–3 (ages 5–8). Monty, a friendly maths monster, reads every question aloud, shows the maths with ten frames, counters, base-ten blocks and number lines, and never makes a child feel wrong.

This repo holds the **marketing website** (`/`) and the **app** (`/app`), a touch-first installable web app (PWA) for tablets and phones.

## Status: Phase 3 (Parent side) of the 8-week MVP plan

Phase 3 added:

- **Stickers and Monty's outfits.** A sticker after the first game, then one every 3 games (12 in the book). Outfits: Starter from day one, Star student when a world has all 3 stars, Maths royalty when the sticker book is full. All cosmetic, nothing to buy. Sticker book and wardrobe at `/app/play/<child>/stickers`.
- **The weekly report.** Days played, minutes, skills mastered, the skill to watch, the mistake pattern Monty spotted, a 2-minute home activity from an approved list, and a note when a child is ready for the next year. It shows live in the parent area, and every Sunday the `weekly-report` function saves it and emails it.
- **AI, parent side only.** Claude writes the 2–3 sentence summary at the top of the Sunday report, from anonymised numbers and skill names (no names, emails or ids). Home activities are only ever picked from `HOME_ACTIVITIES`, never written by the AI. Without an API key, or if the call fails, a plain template summary is used.
- **Stripe.** "Start free trial" opens Stripe Checkout (14-day trial, £7.99 a month or £59 a year). A webhook keeps the subscription status in step, emails a reminder on day 11, and "Manage or cancel" in the parent area opens Stripe's billing page. Billing fields can only be changed by the webhook, not the browser.

### Phase 2 (Play loop)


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

**Not yet:** the other five worlds (Phase 4). Play isn't blocked when a subscription is cancelled yet. All question templates are drafts (`approvedBy: null`) until a primary teacher signs them off.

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

## Payments, Sunday emails and the AI summary (Phase 3)

These run as Supabase Edge Functions in `supabase/functions`. You need the [Supabase CLI](https://supabase.com/docs/guides/cli) (`npx supabase login`, then `npx supabase link --project-ref <your ref>`).

1. In the SQL editor, run `supabase/migrations/0002_rewards_reports_billing.sql` (only this file; 0001 is already in).
2. **Stripe** (start in test mode): create a product "Monty" with two recurring prices, £7.99 monthly and £59 yearly. In Settings → Billing → Customer portal, turn on cancelling and switching plans.
3. **Resend**: add and verify your sending domain, and create an API key.
4. **Claude**: create an API key at platform.claude.com.
5. Set the secrets (use your own values; never commit them):

   ```bash
   npx supabase secrets set SITE_URL=https://your-site.vercel.app \
     STRIPE_SECRET_KEY=sk_test_... STRIPE_PRICE_MONTHLY=price_... STRIPE_PRICE_YEARLY=price_... \
     RESEND_API_KEY=re_... EMAIL_FROM="Monty <hello@your-domain>" \
     ANTHROPIC_API_KEY=sk-ant-... CRON_SECRET=<a long random string>
   ```

6. Deploy the functions:

   ```bash
   npx supabase functions deploy create-checkout
   npx supabase functions deploy billing-portal
   npx supabase functions deploy stripe-webhook --no-verify-jwt
   npx supabase functions deploy weekly-report --no-verify-jwt
   ```

7. In Stripe → Developers → Webhooks, add an endpoint `https://<ref>.supabase.co/functions/v1/stripe-webhook` with the events `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted` and `customer.subscription.trial_will_end`. Then set its signing secret: `npx supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...`
8. Schedule the Sunday report. In Database → Extensions turn on `pg_cron` and `pg_net`, then run this in the SQL editor with your project ref and `CRON_SECRET`:

   ```sql
   select cron.schedule('monty-weekly-report', '0 7 * * 0', $$
     select net.http_post(
       url := 'https://<ref>.supabase.co/functions/v1/weekly-report',
       headers := jsonb_build_object('Authorization', 'Bearer <CRON_SECRET>', 'Content-Type', 'application/json'),
       body := '{}'::jsonb,
       timeout_milliseconds := 120000
     );
   $$);
   ```

   That's 07:00 UTC every Sunday (7 or 8am UK time). To try it straight away, run the `select net.http_post(...)` part on its own.

The AI summary uses Claude Opus 5.5 at low effort, once per child per week, on a few hundred tokens each way: about 1p per report, or roughly 5p per child a month. If Claude declines a request, the API retries on a fallback model; if that fails too, the template summary is used.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm test` | Content, engine, rewards and report tests (every template checked across 500 seeds) |
| `npm run build` | Type-check and production build into `dist/` |
| `npm run lint` | oxlint |

## Deploying

`dist/` is a static single-page app. `vercel.json` (Vercel) and `public/_redirects` (Netlify) send every app route to `index.html`, so `/app/...` pages load on refresh. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the host's environment variables.

## How the pieces fit

- **Content** (`src/lib/content`): worlds, skills and question templates. A template generates new numbers each time, the answer tiles, a mistake tag for each wrong tile, two hint steps and a walkthrough. All of Monty's words are fixed text with numbers slotted in. Nothing a child hears is generated live.
- **Engine** (`src/lib/engine.ts`): mastery (0–100 per skill, mastered at 80), session planning, world unlocking, stars and warm-up placement. Pure functions, unit-tested.
- **Data** (`src/lib/data`): one `DataStore` interface with two back ends, Supabase or this device.
- **Rewards** (`src/lib/rewards.ts`): which stickers and outfits a child has earned, worked out after each game.
- **Weekly report** (`supabase/functions/_shared/report.ts`): pure code shared by the parent area and the `weekly-report` function: the week's facts, the approved home activities and the template summary.
