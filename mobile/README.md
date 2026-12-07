# Monty app (Expo)

The iPhone, iPad and Android app, built with Expo and React Native. It replaces the Capacitor
app in `../ios` and `../android` once it can do everything that app does. It keeps the same
app id (`io.getmonty.app`), so it goes out as an update to the existing store listings.

## How it shares code with the website

The maths engine, questions, Monty's lines, the data layer, tasks and rewards all live in
`../src/lib` and are used by both. `metro.config.js` makes that work:

- Packages that shared files import come from this folder's `node_modules`, so there is one React.
- A shared file with a sibling `name.native.ts` uses that instead in the app. These are the app's
  versions of the browser-only modules: `voice` (the phone's player and speech), `data/index`
  (sign-in kept in the app's storage), `platform`, `analytics` (none in the app) and `sounds`.
  The website never sees them.

Drawings (Monty, the crew, the islands, stickers, icons) are converted from the website's
components by `scripts/svg-to-native.py`. When a website drawing changes, convert it again:

```bash
python3 scripts/svg-to-native.py ../src/components/Monty.tsx src/components/Monty.tsx
```

## Running it

```bash
npm install
npm run typecheck
npx expo start
```

Without settings it runs in demo mode, keeping everything on the device. To use the real
accounts, create `.env` here with the public values (the same ones as the website's):

```
EXPO_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<the anon / publishable key>
EXPO_PUBLIC_SITE_URL=https://getmonty.io
```

Only the public anon key belongs here: it is built into the app. Never the service role key.

## Building for the stores (EAS, no Mac needed)

```bash
npx eas-cli login
npx eas-cli build --platform android --profile preview   # an APK to try on a phone
npx eas-cli build --platform all --profile production    # for the stores
```

Set the three `EXPO_PUBLIC_` values as EAS environment variables (expo.dev → the project →
Environment variables) for the preview and production builds. Google Play needs the app signed
with the same upload key as the Capacitor app: give EAS that key when it asks (`eas credentials`).
Raise `version`, `ios.buildNumber` and `android.versionCode` in `app.json` for each release.

## What's in the app so far (stage 1)

Sign-in, who's playing, the island map, and the game: warm-up, island rounds and tasks, with
answer tiles, the number keypad, hints, walkthroughs, stars, mastery, rewards and the screen
timer. Pictures drawn so far: ten frames, counters, number lines and groups.

Still to port before release: the other question pictures and the hands-on games (build, sort,
order, match, set the clock, shade), the dance and joke celebrations and sounds, the sticker book,
the shop, the tasks page, screen-rest, sign-up and setup, and the grown-ups area.
