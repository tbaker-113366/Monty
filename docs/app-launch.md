# Launching Monty as an app (iPhone, iPad and Android)

The apps are the same React app as the website, wrapped with [Capacitor](https://capacitorjs.com). The native projects live in `ios/` and `android/`. Change the web code once and both apps get it.

## What's already in place

- **Native projects** for iOS (Swift Package Manager, no CocoaPods) and Android, app id `com.montymaths.app`, name "Monty".
- **Icons and splash screens** for every size, made from `assets/icon-only.png` (1024×1024) and `assets/splash.png`. To change them, replace those files and run `npx @capacitor/assets generate --ios --android --iconBackgroundColor '#4b57e3' --splashBackgroundColor '#fff8ec'`.
- **App behaviour** (`src/lib/platform.ts`, `isApp`):
  - No Stripe in the app. Apple and Google require their own in-app purchase for subscriptions, so the trial step asks for a **pilot code** instead, and the billing buttons are hidden. Families who already pay on the website just sign in.
  - **No third-party analytics** (PostHog is off), as the Kids Category and Google's Families policy require.
  - **Email sign-in only** for now. Google and Apple sign-in need native set-up (see "Before the public launch").
  - **Delete account** in the grown-ups area deletes everything, as Apple requires (`delete-account` function).
  - Monty's fallback voice uses the phone's own text-to-speech (Android's web view has none). ElevenLabs clips play as on the website.
  - Links in emails (confirm your email, reset your password) open the **website**. After resetting a password there, sign in on the app.
  - Opens straight into the app, not the marketing site. Safe areas (notches) are handled.

## What you need (your side)

| | Cost | Notes |
| --- | --- | --- |
| Apple Developer Program | £79 a year | developer.apple.com/programs. As a company you need a D-U-N-S number (free, takes a few days). |
| Google Play Console | $25 once | play.google.com/console. **New personal accounts must run a closed test with at least 12 testers for 14 days** before they can publish. A company (organisation) account avoids this. |
| A Mac with Xcode | | Needed to build and upload the iOS app. No Mac? Use a cloud build service such as Codemagic or Ionic Appflow. |
| Android Studio | free | Windows, Mac or Linux. |

## Build the apps

1. Make a `.env` file next to `package.json` (it is not committed) with the live settings. The app reads them when it's built, not from Vercel:

   ```
   VITE_SUPABASE_URL=https://<your-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon key>
   VITE_SITE_URL=https://<your website>
   ```

2. Install Node.js 24 or newer (the Capacitor tools need it), then:

   ```bash
   npm install
   npm run app:ios       # builds, copies into ios/, opens Xcode
   npm run app:android   # builds, copies into android/, opens Android Studio
   ```

3. **iOS (Xcode):** select the App target → Signing & Capabilities → choose your team. Then Product → Archive → Distribute → App Store Connect.
4. **Android (Android Studio):** Build → Generate Signed App Bundle → create a keystore (**back it up; you can never replace it**) → upload the `.aab` to Play Console.

Every time the web code changes: `npm run app:sync`, then archive or bundle again, with the version number raised (Xcode: Version/Build; Android: `versionCode` and `versionName` in `android/app/build.gradle`).

## Pilot testing (no store review of the listing needed)

- **iPhone/iPad: TestFlight.** In App Store Connect, add the build to TestFlight and invite pilot families by email or a public link. External testers need a short Beta App Review (about a day).
- **Android: internal testing** in Play Console (up to 100 testers by email). Use **closed testing** for the 12-testers-for-14-days rule if your account needs it.
- Families sign up in the app and enter the pilot code.

## Store listings

- **Category:** Education. On Apple, choose the **Kids Category, ages 6–8**. On Google, opt in to **Designed for Families** with target ages 5–8 (and consider "Teacher Approved" later).
- **Privacy policy URL:** `https://<your website>/privacy`. **Support URL:** a page or email address.
- **Apple App Privacy / Google Data safety:** data collected:
  - Parent's email address, for the account.
  - Child's nickname and school year, for the app's functionality.
  - Answers and progress, also for the app's functionality.

  None of it is used for tracking, nothing is sold, and it's deleted on request. Processors: Supabase (data), ElevenLabs (the nickname, to say hello), Anthropic (anonymised weekly summary), Resend (emails).
- **Age rating questionnaire:** no violence, ads, chat, gambling or user-generated content. Expect 4+ / PEGI 3.
- **Screenshots:** iPhone 6.9" (1320×2868), iPad 13" (2064×2752), and Android phone and tablet. Take them from a simulator showing the map, a question with its picture, the dance, and the parent report.
- **Review notes:** give Apple and Google a test account email, password and parent PIN (pilot code already entered), and explain that children don't talk to an AI: every line is pre-written.

## Before the public launch (not needed for the pilot)

1. **In-app purchase.** Add the £7.99/month and £59/year subscriptions in App Store Connect and Play Console, and connect them with RevenueCat (simplest) or StoreKit/Play Billing. On Apple, purchases in a Kids Category app must sit behind a parental gate (the parent PIN).
2. **Google and Apple sign-in in the app,** if wanted. If you offer Google sign-in on iOS, Apple requires Sign in with Apple too.
3. **Universal links / app links,** so email links open the app instead of the website.
4. Check **sound on iPhone with the silent switch on**: the device voice plays, but web audio clips follow the switch.
