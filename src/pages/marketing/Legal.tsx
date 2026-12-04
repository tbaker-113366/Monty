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
        <p>Children never chat with an AI. Every line Monty says is written and checked by a person in advance. Behind the scenes, an AI model may review anonymised answers (numbers only, no names) to spot mistake patterns and write your weekly report, under a data processing agreement and a no-training setting.</p>
        <h2>No ads, no tracking for marketing</h2>
        <p>There are no ads, in-app purchases or social features for children. We don't profile children for marketing, and we don't use third-party ad trackers.</p>
        <h2>Your rights</h2>
        <p>You can download or delete all of your child's data at any time from the parent settings, behind your PIN.</p>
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
        <p>Monty is for parents and carers aged 18 or over to use with their children in Years 1–3. A free trial lasts 14 days; we remind you on day 12, and you won't be charged if you cancel before day 14.</p>
      </article>
    </MarketingLayout>
  );
}
