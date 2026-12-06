import { Link } from 'react-router-dom';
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
          If we turn analytics on, we count visits to the website and the steps of parent sign-up (for example "added a child" or "set a PIN") with PostHog, hosted in the EU. It
          uses no cookies, records the page but not what you type, and sends nothing at all from your child's screens. It never receives names or email addresses.
        </p>
        <h2>Who helps us run Monty</h2>
        <p>
          Supabase (accounts and data), Stripe (gifts to Monty; we never see your card), Resend (emails), Anthropic (the weekly summary, as above), ElevenLabs (Monty's voice, as above), PostHog (analytics, as above) and
          Vercel (hosting). Each only gets what it needs for its job.
        </p>
        <h2>Donors and schools</h2>
        <p>
          If you give a gift, we keep your name, email address, the amount and, for a company, its name, website and logo, so we can thank you, send receipts and run monthly gifts. If you choose to be shown
          on our sponsors page, we show only your company's name, website, logo and the year you started supporting us, after we've checked it. If a school gets in touch, we keep the contact details and
          message it sends us, to reply and set Monty up. We delete enquiries we no longer need after 2 years, and keep gift records for 6 years because the law requires it. Neither is ever linked to a
          child's account.
        </p>
        <h2>Your rights</h2>
        <p>You can download or delete all of your child's data at any time from the parent settings, behind your PIN. Deleting removes your children's profiles and everything linked to them, including recordings of Monty saying their names.</p>
      </article>
    </MarketingLayout>
  );
}

/**
 * Terms of use, in plain English. A draft: a solicitor should check it, and the bracketed
 * company details must be filled in, before families outside the pilot sign up.
 */
export function Terms() {
  return (
    <MarketingLayout title="Terms">
      <article className="mk-legal">
        <h1>Terms of use</h1>
        <p className="mk-draft">Draft for review. Not yet checked by a solicitor.</p>
        <p>
          These terms are the agreement between you and us when you use Monty, on this website or in the Monty app. We've kept them short and plain. Please read them with our <Link to="/privacy">privacy policy</Link>, which
          explains what we keep and why.
        </p>

        <h2>Who we are</h2>
        <p>
          Monty is run by [company name], a company registered in England and Wales (company number [number]), at [registered address]. You can contact us at [support email].
        </p>

        <h2>Who Monty is for</h2>
        <p>
          Monty is maths practice for children in Years 1 to 3 (ages 5 to 8). The account belongs to a parent or carer aged 18 or over, who sets it up, chooses what children see and looks after the parent PIN. One account covers
          up to 3 children in your household.
        </p>

        <h2>Your account</h2>
        <p>
          Keep your password and parent PIN to yourself: anyone with them can see your reports and change your settings. Tell us straight away if you think someone else has used your account. Please give us an email address
          that's yours, so password links and reports reach you.
        </p>

        <h2>Monty is free</h2>
        <p>
          Monty is free for families and schools: there's no trial, no subscription and no card to give. It's paid for by gifts from companies and people who want children to love maths. If we ever plan to charge for
          anything, we'll tell you first and it will never be taken without you choosing it.
        </p>

        <h2>Gifts to support Monty</h2>
        <ul>
          <li>Anyone aged 18 or over can give a one-off or monthly gift on our <Link to="/donate">donate page</Link>. Payments are taken by Stripe; we never see your card.</li>
          <li>
            Monty isn't a registered charity yet, so gifts aren't eligible for Gift Aid or charity tax relief. A gift doesn't buy anything: it doesn't change what anyone sees in Monty, and sponsors never appear
            in the children's screens.
          </li>
          <li>Monthly gifts continue until you cancel. To cancel or change one, reply to your receipt email and we'll stop it straight away.</li>
          <li>
            Companies can choose to be thanked on our <Link to="/sponsors">sponsors page</Link> with their name, website and logo. We check every sponsor first and may decline or remove one that isn't right for a
            children's maths app; if we decline yours, we'll refund the gift if you ask.
          </li>
          <li>If something went wrong with a gift (the wrong amount, a duplicate), tell us within 30 days and we'll refund it.</li>
        </ul>

        <h2>Schools</h2>
        <p>
          Schools can use Monty free with their pupils. <Link to="/schools">Get in touch</Link> and we'll set it up with you.
        </p>

        <h2>The Monty apps</h2>
        <p>
          The iPhone, iPad and Android apps use the same account as the website. There's nothing to buy inside the apps at the moment. Apple's and Google's own terms also apply to downloading them.
        </p>

        <h2>What Monty is, and isn't</h2>
        <p>
          Monty helps children practise the maths they learn at school, following the National Curriculum for England. It's practice, not a replacement for school or a teacher, and we can't promise any particular result.
          Every word Monty says is written and checked in advance: children don't chat with anyone, or with an AI, and there are no ads.
        </p>

        <h2>Using Monty fairly</h2>
        <p>
          Please use Monty for your own family, not to run a business (schools, <Link to="/schools">ask us</Link>). Don't copy, resell or try to take apart Monty, its questions, pictures or voice, or try to get round its limits or
          security. Monty, its characters, questions, pictures and Monty's voice belong to us or the people who license them to us.
        </p>

        <h2>If things go wrong</h2>
        <p>
          We work hard to keep Monty running, but it may sometimes be unavailable, for example while we fix or improve it. We may change Monty's features.
        </p>
        <p>
          We're responsible for loss or damage you suffer that's a foreseeable result of us breaking these terms or not taking reasonable care. We're not responsible for loss that wasn't foreseeable, or for business losses.
          Nothing in these terms limits our responsibility for death or personal injury caused by our negligence, for fraud, or your legal rights as a consumer.
        </p>

        <h2>Ending your account</h2>
        <p>
          You can <Link to="/delete-account">delete your account</Link> at any time, which deletes your family's data straight away. We may suspend or close an account that's misused, after warning you where we reasonably
          can.
        </p>

        <h2>Changes to these terms</h2>
        <p>If we change these terms in a way that matters, we'll email you at least 30 days before. If you don't agree, you can cancel before the change applies.</p>

        <h2>The law</h2>
        <p>
          These terms are governed by the law of England and Wales. If you live in Scotland or Northern Ireland, you can also bring a claim in your local courts. If something's wrong, please contact us first: most things can
          be put right quickly.
        </p>
      </article>
    </MarketingLayout>
  );
}

/** How to delete a Monty account. Google Play asks for this page, outside the app. */
export function DeleteAccount() {
  return (
    <MarketingLayout title="Delete your account">
      <article className="mk-legal">
        <h1>Delete your Monty account</h1>
        <p>You can delete your Monty account and all of your family's data yourself, at any time, in the Monty app or on this website.</p>
        <h2>How to delete it</h2>
        <ol>
          <li>
            Open the Monty app, or <a href="/app">sign in on this website</a>.
          </li>
          <li>Tap the padlock at the top of the map to open the grown-ups area, and enter your parent PIN.</li>
          <li>
            Under <strong>Account</strong>, tap <strong>Delete account</strong>, then confirm twice.
          </li>
        </ol>
        <p>
          It happens straight away. If you can't sign in, first use <a href="/app/forgot-password">Forgot your password?</a> to get back in.
        </p>
        <h2>What is deleted</h2>
        <p>
          Everything: your sign-in and email address, your children's profiles (nickname, school year), all their answers, progress, stickers and reports, your weekly check-ins, and the recordings of Monty saying
          your children's names. Any subscription is cancelled.
        </p>
        <h2>What is kept</h2>
        <p>
          Nothing in Monty itself. Backups made before you deleted your account are kept for up to 7 days, then gone. If you ever paid by card, Stripe keeps the payment records the law requires; we never see your
          card.
        </p>
        <h2>Deleting your child's data but keeping your account</h2>
        <p>
          In the grown-ups area, <strong>Delete children's data</strong> removes your children's profiles and progress but keeps your sign-in.
        </p>
      </article>
    </MarketingLayout>
  );
}
