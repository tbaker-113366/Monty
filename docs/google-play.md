# Google Play: what to type in Play Console

Answers for each Play Console form, ready to paste. The build steps are in [app-launch.md](app-launch.md).

App ID: `io.getmonty.app` (permanent once uploaded). The pilot code is in the `PILOT_CODE` Supabase secret; families type it on the trial step instead of paying.

## 1. Create app

| Field | Answer |
| --- | --- |
| App name | Monty: Maths for Kids 5–8 |
| Default language | English (United Kingdom) |
| App or game | App |
| Free or paid | Free |

## 2. Store listing

**Short description** (80 characters max):

> Friendly maths practice for ages 5–8. Short games, no ads, made for UK schools.

**Full description:**

> Meet Monty, a friendly monster who loves maths.
>
> Monty helps children in Years 1, 2 and 3 (ages 5 to 8) practise the maths they learn at school, a few minutes a day. Children sail between islands, from Counting Cove and Bond Bay to Times Town, Clock Island and the Far Away Worlds, each one a part of the National Curriculum.
>
> MADE FOR YOUNG CHILDREN
> • Monty reads every question aloud, so children who are still learning to read can play on their own.
> • Pictures first: ten frames, number lines, coins, clocks and shapes show what the numbers mean.
> • When something is tricky, Monty shows how, step by step, then tries a similar question so your child finishes on a success.
> • Questions get harder only when your child is ready.
> • Short games of about 6 minutes, with a break after 10. No streaks, no pressure, no endless play.
>
> FOR PARENTS
> • A short email every Sunday: what your child practised, what to keep an eye on, and a 2-minute activity to try at home.
> • A grown-ups area behind your own PIN, with reports and settings.
> • Up to three children on one account.
>
> SAFE BY DESIGN
> • No ads, ever. No chat. No links out of the app for children.
> • Children never talk to an AI: every word Monty says is written and checked in advance.
> • We only keep what Monty needs: your email, and each child's nickname and school year. Delete everything at any time.
>
> Monty is currently free for pilot families with a pilot code.

| Asset | What to use |
| --- | --- |
| App icon (512×512) | `assets/icon-only.png`, resized to 512×512 |
| Feature graphic (1024×500) | To make: Monty on the map, with the name |
| Phone screenshots (at least 2) | The map, a question with its picture, Monty's dance, the parent report |
| Tablet screenshots | The same, on a 7" and a 10" tablet |
| Category | Education |
| Contact email | Your support address |
| Website | https://getmonty.io |

## 3. App content

**Privacy policy:** `https://getmonty.io/privacy`. Have it checked first: it still says "Draft for review".

**App access:** choose "All or some functionality is restricted", and add a test account:
- Make a parent account in the app, add a child, enter the pilot code and set a PIN.
- Give Google the email, the password and the PIN, and explain: "Sign in, tap the child to play. The padlock on the map opens the parent area (PIN). Children never talk to an AI: every line Monty says is pre-written."

**Ads:** No, the app does not contain ads.

**Content rating** (IARC questionnaire): category "Reference, News, or Educational". Answer No to violence, fear, sexuality, language, controlled substances, gambling, user interaction or chat, sharing location, and digital purchases. Expect PEGI 3 / Everyone.

**Target audience and content:**
- Age groups: **5 and under** and **6–8**. Don't tick 9 or older.
- This puts Monty under Google's Families policy. Monty already meets it: no ads, no analytics in the app, no third-party sign-in, nothing that tracks children.
- "Could your store listing unintentionally appeal to children?" doesn't apply: it is for children.

**News app:** No. **Government app:** No. **Financial features:** None. **Health:** None.

**Account deletion:**
- The app lets people create an account: Yes.
- Delete account link: `https://getmonty.io/delete-account`.

## 4. Data safety

Is data encrypted in transit? **Yes**. Can people ask for data to be deleted? **Yes** (in the app, and at the link above). Is any data shared with third parties? **No**: Supabase, ElevenLabs, Resend and Anthropic only process it for us, which Google doesn't count as sharing.

Data collected (none of it optional, none of it shared, none used for ads or marketing):

| Data type | What it is | Purpose |
| --- | --- | --- |
| Personal info → Email address | The parent's sign-in | Account management, App functionality |
| Personal info → Name | The child's nickname (up to 20 letters) | App functionality |
| Personal info → Other info | The child's school year | App functionality |
| App activity → App interactions | Answers, progress and stars | App functionality (the child's progress and the parent's reports) |

Not collected: location, contacts, photos, audio, files, device IDs, crash logs, purchase history.

## 5. Testing, then production

1. **Internal testing:** upload the `.aab`, add testers by email (up to 100), share the opt-in link. No review; it's live within minutes.
2. **Production:** promote the tested build, choose countries (start with the United Kingdom), send for review. Apps for children usually take 3–7 days.

Each update: raise `versionCode` (by 1) and `versionName` in `android/app/build.gradle`, run `npm run app:sync`, build a new signed bundle, upload.
