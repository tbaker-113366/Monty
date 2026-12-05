import { MarketingLayout } from './MarketingLayout';

/**
 * Plain-English privacy summary. A data protection adviser should review and
 * complete this before any family outside the founder's own uses Monty.
 */
export function Privacy() {
  return (
    <MarketingLayout title="Privacy">
      <article className="mk-legal">
        <h1>Privacy policy</h1>
        <p className="mk-draft">Draft for review. Not yet checked by a data protection adviser.</p>
        <h2>Who has an account</h2>
        <p>Only parents and carers aged 18 or over have accounts. Children are profiles under a parent account, with no email or password of their own.</p>
        <h2>What we keep about your child</h2>
        <p>A first name or nickname, their school year, the Monty picture they chose, and their answers in the game. We do not collect a surname, school, photo, location or voice recordings.</p>
        <h2>Consent</h2>
        <p>Children under 13 can't consent to online services in the UK, so you give consent for your child when you set up the account. We follow the ICO Children's Code: high privacy by default, minimal data, and no nudges.</p>
        <h2>How Monty talks</h2>
        <p>Children never chat with an AI. Every line Monty says is written and checked by a person in advance. Monty's voice is made from those fixed lines by ElevenLabs text-to-speech. So that Monty can say hello by name, your child's nickname is sent to ElevenLabs in lines like "Hey Sam!", and nothing else about them. Those recordings are kept privately for your family and deleted when you delete your data. Behind the scenes, an AI model (Claude, by Anthropic) writes the two or three sentences at the top of your weekly report. It only sees numbers and skill names, never names, emails or answers, and the data isn't used to train it. The mistake patterns and home activities come from our own fixed lists, not from the AI.</p>
        <h2>No ads, no tracking for marketing</h2>
        <p>There are no ads, in-app purchases or social features for children. We don't profile children for marketing, and we don't use third-party ad trackers.</p>
        <h2>Analytics</h2>
        <p>
          If we turn analytics on, we count visits to the website and the steps of parent sign-up (for example "added a child" or "started a trial") with PostHog, hosted in the EU. It
          uses no cookies, records the page but not what you type, and sends nothing at all from your child's screens. It never receives names or email addresses.
        </p>
        <h2>Who helps us run Monty</h2>
        <p>
          Supabase (accounts and data), Stripe (payments; we never see your card), Resend (emails), Anthropic (the weekly summary, as above), ElevenLabs (Monty's voice, as above), PostHog (analytics, as above) and
          Vercel (hosting). Each only gets what it needs for its job.
        </p>
        <h2>Your rights</h2>
        <p>You can download or delete all of your child's data at any time from the parent settings, behind your PIN. Deleting removes your children's profiles and everything linked to them, including recordings of Monty saying their names.</p>
      </article>
    </MarketingLayout>
  );
}

export function Terms() {
  return (
    <MarketingLayout title="Terms">
      <article className="mk-legal">
        <h1>Terms</h1>
        <p className="mk-draft">Draft placeholder. Full terms to be written before launch.</p>
        <p>Monty is for parents and carers aged 18 or over to use with their children in Years 1–3. A free trial lasts 14 days; we email you a reminder on day 11, and you won't be charged if you cancel before day 14. Pilot families with a pilot code play free for the pilot and aren't asked for a card.</p>
      </article>
    </MarketingLayout>
  );
}
