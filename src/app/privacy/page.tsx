import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalPage,
  LEGAL_CONTACT,
  LEGAL_OPERATOR,
} from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy — Citrip",
  description: "What Citrip collects, why, who it is shared with, and your choices.",
};

const mail = <a href={`mailto:${LEGAL_CONTACT}`}>{LEGAL_CONTACT}</a>;

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 9, 2026">
      <p>
        Citrip (&quot;Citrip&quot;, &quot;we&quot;, &quot;us&quot;) is an AI
        trip planner operated by {LEGAL_OPERATOR}. This policy explains what we
        collect when you use citrip.app, why, who we share it with, and the
        choices you have. Questions go to {mail}.
      </p>

      <h2>The short version</h2>
      <ul>
        <li>We collect what we need to run your account and plan your trips.</li>
        <li>We don&apos;t sell your data, and we don&apos;t show ads.</li>
        <li>
          Your trip details are sent to the services that build the itinerary
          (Google&apos;s Gemini AI, Google Maps and OpenWeather), and to nobody
          else.
        </li>
        <li>You can ask us to export or delete your data at any time.</li>
      </ul>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Account details:</strong> your email address and, if you sign
          in with Google, your name and profile picture from your Google
          account. If you sign up with a password, it is stored only as a
          secure hash by our authentication provider; we never see it.
        </li>
        <li>
          <strong>Profile preferences:</strong> anything you add, such as your
          home city and favourite interests.
        </li>
        <li>
          <strong>Trip requests and itineraries:</strong> the city, dates,
          times, interests, budget, travel style and any refinement notes you
          enter, and the itineraries we generate, including the places, times
          and weather forecasts in them.
        </li>
        <li>
          <strong>Places you keep:</strong> favourites and saved places, and any
          notes you add to them.
        </li>
        <li>
          <strong>Usage records:</strong> for each itinerary request we record
          the city, date, interests, whether it succeeded, how long it took and
          what it cost us to produce. We use this to keep the service running,
          set fair limits and prevent abuse.
        </li>
        <li>
          <strong>Basic analytics:</strong> page views and general device and
          country information through Vercel Web Analytics, which does not use
          cookies and does not identify you personally.
        </li>
      </ul>
      <p>
        We do not access your device&apos;s location, contacts or photos. The
        city you plan for is the one you type in.
      </p>

      <h2>How we use it</h2>
      <ul>
        <li>To create and secure your account and keep you signed in.</li>
        <li>To generate, save and show your itineraries, favourites and saved places.</li>
        <li>To send account emails such as sign-up confirmation and password resets.</li>
        <li>To monitor cost, reliability and misuse, and to enforce usage limits.</li>
        <li>To understand, in aggregate, how Citrip is used so we can improve it.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>
        We share data only with the service providers that run Citrip, and only
        what each one needs:
      </p>
      <ul>
        <li>
          <strong>Supabase</strong> stores your account and app data and
          handles sign-in.
        </li>
        <li>
          <strong>Vercel</strong> hosts the website and provides cookieless
          analytics.
        </li>
        <li>
          <strong>Google</strong>: Gemini receives your trip request to draft
          the itinerary, Google Maps Platform (Places and Routes) receives place
          names, locations and the city to find places, photos and travel
          times, and Google Sign-In verifies your identity if you choose it. We
          use Gemini&apos;s paid service, which under Google&apos;s terms is not
          used to improve Google&apos;s products. Use of Google Maps features
          is also subject to the{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
            Google Privacy Policy
          </a>
          .
        </li>
        <li>
          <strong>OpenWeather</strong> receives the location of your trip to
          return a forecast.
        </li>
        <li>
          <strong>Resend</strong> delivers account emails to your address.
        </li>
      </ul>
      <p>
        We may also disclose information if the law requires it, or to protect
        the safety of our users or the service. If Citrip is ever transferred to
        a new owner, this policy will continue to apply to your data.
      </p>

      <h2>Cookies and browser storage</h2>
      <p>
        We use strictly necessary cookies to keep you signed in. Citrip also
        stores a few preferences in your browser, such as whether the sidebar is
        pinned and the trip you are currently planning, so a refresh does not
        lose your work. We don&apos;t use advertising or cross-site tracking
        cookies.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep your account data until you delete your account or ask us to.
        When an account is deleted, its profile, trips, favourites and saved
        places are deleted with it. Usage records are kept for cost and abuse
        tracking, but are no longer linked to you.
      </p>

      <h2>Your choices and rights</h2>
      <ul>
        <li>You can edit your profile and delete trips and places in the app.</li>
        <li>
          You can delete your whole account any time in Settings → Delete
          account.
        </li>
        <li>
          If you share a trip, anyone with its link can view that trip (its
          title, dates, city and stops, but not your name or email). You can
          turn a link off at any time with &ldquo;Stop sharing&rdquo;.
        </li>
        <li>
          You can ask for a copy of your data, a correction, or deletion of your
          account and everything in it by emailing {mail} from the address on
          your account. We respond within 30 days.
        </li>
        <li>
          Depending on where you live, you may have additional rights under
          local law (for example the GDPR or the CCPA). Contact us and we will
          honour them.
        </li>
      </ul>

      <h2>Security</h2>
      <p>
        Data is encrypted in transit, access to it is restricted, and each
        user&apos;s data is protected by row-level access rules in our
        database. No system is perfectly secure, so please use a strong, unique
        password.
      </p>

      <h2>Children</h2>
      <p>
        Citrip is not intended for children under 13, and we don&apos;t
        knowingly collect their data. If you believe a child has created an
        account, contact us and we will delete it.
      </p>

      <h2>International users</h2>
      <p>
        Citrip is run from the United States, and our providers may process
        data in the United States and other countries.
      </p>

      <h2>Changes</h2>
      <p>
        If we change this policy we will update the date above, and for
        significant changes we will let you know in the app or by email.
      </p>

      <h2>Contact</h2>
      <p>
        {LEGAL_OPERATOR}, operator of Citrip · {mail}. See also our{" "}
        <Link href="/terms">Terms of Service</Link>.
      </p>
    </LegalPage>
  );
}
