# Monty

A gamified maths tutor for Years 1–3 (ages 5–8). Monty, a friendly maths monster, reads every question aloud, shows the maths with ten frames, counters, base-ten blocks and number lines, and never makes a child feel wrong.

This repo holds the **marketing website** (`/`) and the **app** (`/app`), a touch-first installable web app (PWA) for tablets and phones.

## Status: Phase 4 (Pilot) of the 8-week MVP plan

Phase 4 added:

- **All 7 worlds.** Plus Peaks (adding and subtracting to 100 and with 3-digit numbers), Times Town (groups, sharing, the 2, 5, 10, 3, 4 and 8 times tables), Fraction Falls (halves, quarters, thirds, naming fractions, fractions of amounts), Coin Castle (coin values, totals, change) and Clock Island (o'clock to 5 minutes, durations). 18 new templates over 20 new skills, with new pictures: groups, fraction bars and pies, coins and a clock face.
- **Unlocking.** Counting Cove and Bond Bay are open from the start. A world opens when the world before it is 60% done (or once the child has started it): Bond Bay → Plus Peaks; Counting Cove → Times Town, Coin Castle and Clock Island; Times Town → Fraction Falls.
- **Pilot codes.** A family with the pilot code taps "I have a pilot code" at the trial step and plays free for the pilot, with no card. The code is checked on the server (`join-pilot`).
- **Weekly check-in** for pilot families in the parent area: how the week went (1–5), "Would you pay £7.99 a month?" and a comment. The Sunday email links to it.
- **Go/no-go numbers** as database views (see below): GO when at least 50% of families play 4+ days a week and at least 20% say they'd pay.
- **Cancelled plans.** When a subscription is cancelled, Monty has a rest: the child sees a friendly screen and the parent can restart the plan (no second free trial).
- **PostHog analytics, parent journey only** (off until you add a key; see below). No cookies, no SDK, nothing from the child's screens.
- **Monty's shop.** Children spend the stars they earn in five sections: hats, tops, accessories (Monty wears one of each at once), friends (a puppy, dragon, robot… who stands next to Monty everywhere) and celebrations, which are the dances Monty does for 3 right in a row, each with its own tune. No real money, nothing random, no countdowns. Run `supabase/migrations/0006_shop.sql` once so Monty's look can be saved.
- **Islands open one after another**: each opens when the one before it is half done (up to the child's year), with a "new island" celebration on the map. Each island is its own little scene (a beach cove, a harbour with a lighthouse, snowy peaks, a town, a waterfall in a forest, a castle, a clock tower).
- **Six ways to answer**, mixed into every session: answer tiles, a number keypad, sorting cards into two boxes, putting cards in order, matching pairs, moving clock hands and shading parts of a shape. Try every one at `/app/content-review`.
- **Monty's voice from ElevenLabs.** Monty speaks in one voice everywhere: Tom. Without ElevenLabs set up, the device's own voice is used. **Grown-ups area → Settings → Test Monty's voice** plays a line and says in plain English why ElevenLabs isn't working, if it isn't.
- **Signing out and back in.** "Forgot your password?" emails a reset link; every setup step shows who's signed in with a Sign out link; clearer sign-in errors, with "Send the link again" for unconfirmed emails.
- **Monty dances and sings** when a child gets 3 right first time in a row: a hop-and-wiggle, floating music notes, a short tune made in the browser and a rhyme in Monty's voice. Not in the warm-up.
- **Functions deploy from GitHub**: `.github/workflows/deploy-functions.yml` deploys every Supabase function when `supabase/functions` changes on `main`, or from Actions → Deploy Supabase functions → Run workflow. It needs the repository secrets `SUPABASE_ACCESS_TOKEN` and `SUPABASE_PROJECT_REF`.
- **iPhone, iPad and Android apps** (Capacitor) in `ios/` and `android/`: pilot codes instead of Stripe, no analytics, email sign-in, Delete account. See [docs/app-launch.md](docs/app-launch.md).
- **Download all data** in the parent settings: everything we hold for the family as a JSON file.
- The app's screens now load on demand, so the marketing site loads faster.

### Phase 3 (Parent side)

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

**Not yet:** All question templates, 31 in total, are drafts (`approvedBy: null`) until a primary teacher signs them off at `/app/content-review`.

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
5. In Authentication → URL Configuration, set the Site URL to your site, and add `https://<your-site>/**` to Redirect URLs. That covers the links in sign-up confirmation emails (`/app/setup`), password reset emails (`/app/reset-password`) and Google sign-in.
6. Supabase's built-in email only sends a few messages an hour. For real families, set up custom SMTP (Authentication → SMTP, e.g. with Resend), or turn off Confirm email while testing.

## Payments, Sunday emails and the AI summary (Phase 3)

These run as Supabase Edge Functions in `supabase/functions`. You need the [Supabase CLI](https://supabase.com/docs/guides/cli) (`npx supabase login`, then `npx supabase link --project-ref <your ref>`).

1. In the SQL editor, run `supabase/migrations/0002_rewards_reports_billing.sql` (only this file; 0001 is already in).
2. **Stripe** (start in test mode): create a product "Monty" with two recurring prices, £7.99 monthly and £59 yearly. In Settings → Billing → Customer portal, turn on cancelling and switching plans.
3. **Resend**: add and verify your sending domain, and create an API key.
   Emails: `welcome-email` (once, when setup is finished), `weekly-report` (Sundays) and Supabase's own password reset and confirm-email messages. Those two use the templates in `supabase/templates/`: paste them into Authentication → Emails, and set Authentication → SMTP to `smtp.resend.com`, port 465, user `resend`, password a Resend sending key. Deploy `welcome-email` too, and run `supabase/migrations/0008_emails.sql`.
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
9. Schedule the daily clean-up the same way: deploy `tidy-up` with `--no-verify-jwt`, then schedule `monty-tidy-up` at `'17 3 * * *'` with the URL ending `/functions/v1/tidy-up`. It deletes school enquiries after 12 months, unpaid gifts after 90 days and voice counters after 60 days; an account unused for 23 months gets a warning email, and is deleted 30 days later if still unused. Send the body `{"dryRun": true}` to see what it would do without changing anything.

## Running the pilot (Phase 4)

1. In the SQL editor, run `supabase/migrations/0003_pilot.sql` (only this file).
2. Pick a long pilot code that's hard to guess, set it, and deploy the new and changed functions:

   ```bash
   npx supabase secrets set PILOT_CODE=<a long code>
   npx supabase functions deploy join-pilot
   npx supabase functions deploy create-checkout
   npx supabase functions deploy stripe-webhook --no-verify-jwt
   npx supabase functions deploy weekly-report --no-verify-jwt
   ```

3. Give the code to the 15–20 pilot families. They sign up as normal and use "I have a pilot code" at the trial step.
4. Read the numbers in the SQL editor (they're in a `pilot` schema the app can't reach):

   ```sql
   select * from pilot.gate;         -- the go/no-go decision
   select * from pilot.weekly_gate;  -- week by week
   select * from public.feedback order by week_start desc;  -- ratings and comments
   ```

   A family's "days a week" is averaged over every week since they joined, counting weeks they didn't play as 0. "Would pay" uses each family's latest answer; Maybe doesn't count as yes.

To change a pilot code, set `PILOT_CODE` again. Families who already joined stay in the pilot.

### Monty's voice (ElevenLabs)

1. In the SQL editor, run `supabase/migrations/0004_voice.sql`, then `0005_voice_names.sql`. They add each child's voice choice, a public `voice` bucket for shared clips, a private `voice-private` bucket for clips with a child's nickname, and a daily cap.
2. Set your ElevenLabs API key and deploy the function:

   ```bash
   npx supabase secrets set ELEVENLABS_API_KEY=<your key>
   npx supabase functions deploy voice
   ```

How it works: the app sends Monty's fixed lines one sentence at a time, with maths symbols turned into words. The `voice` function makes each sentence into an MP3 once and saves it. Sentences without a name ("Ready to play?") go in the public bucket and every family reuses them, so ElevenLabs is only paid the first time a sentence is ever said. Sentences with a child's nickname ("Hi Sam!") are kept in the private bucket in that parent's folder, played through links that expire after an hour, and deleted by "Delete all data". If a clip takes longer than 2.5 seconds or fails, the device's voice says the line instead.

- Voice: Tom (`DYkrAHD8iwork3YSUBbs`). To change it without a release: `npx supabase secrets set ELEVENLABS_VOICE_ID=<id>`.
- Model: `eleven_multilingual_v2` by default; set `ELEVENLABS_MODEL` to change it.
- Each family can make at most 400 new clips a day (`VOICE_DAILY_LIMIT`). Already-made clips don't count.
- After changing voice settings in `supabase/functions/voice/index.ts`, change `VERSION` there so every line is made fresh.

### Analytics (optional)

Create a PostHog project in the **EU** region, then add `VITE_POSTHOG_KEY` (the project API key, `phc_...`) to Vercel's environment variables and redeploy. Leave it empty to keep analytics off.

What's sent (`src/lib/analytics.ts`): page views of the website, sign-up and parent area (path only, no query string), and these events: `signup_completed`, `consent_given`, `child_added` (school year), `checkout_started` and `trial_started` (plan), `pilot_joined`, `pilot_code_rejected`, `setup_completed`, `report_viewed`, `check_in_sent` (rating, would pay), `plan_restart_started`. Nothing is sent from `/app/play/...`, no names or emails, no cookies, and person profiles are off.

Useful funnels in PostHog: `$pageview` on `/` → `signup_completed` (the website), and `consent_given` → `child_added` → `checkout_started` → `trial_started` → `setup_completed` (setup). Before sign-up a visit has a random id held in memory only; after it, the parent's account id. The go/no-go numbers still come from `pilot.gate`, which counts play from the database.

The AI summary uses Claude Opus 5.5 at low effort, once per child per week, on a few hundred tokens each way: about 1p per report, or roughly 5p per child a month. If Claude declines a request, the API retries on a fallback model; if that fails too, the template summary is used.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm test` | Content, engine, rewards and report tests (every template checked across 500 seeds) |
| `npm run preview` | Serve the production build locally |
| `npm run app:sync` | Build and copy into the iOS and Android projects (needs Node 24+) |
| `npm run app:ios` / `npm run app:android` | Sync, then open Xcode / Android Studio |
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
