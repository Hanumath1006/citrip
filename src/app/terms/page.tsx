import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalPage,
  LEGAL_CONTACT,
  LEGAL_OPERATOR,
} from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service — Citrip",
  description: "The terms for using Citrip, the AI trip planner.",
};

const mail = <a href={`mailto:${LEGAL_CONTACT}`}>{LEGAL_CONTACT}</a>;

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="December 9, 2026">
      <p>
        These terms are an agreement between you and {LEGAL_OPERATOR}, who
        operates Citrip (&quot;Citrip&quot;, &quot;we&quot;, &quot;us&quot;).
        By creating an account or using Citrip you agree to them and to our{" "}
        <Link href="/privacy">Privacy Policy</Link>. If you don&apos;t agree,
        please don&apos;t use Citrip.
      </p>

      <h2>1. Who can use Citrip</h2>
      <p>
        You must be at least 13 years old, and old enough in your country to
        agree to these terms. If you are under 18, a parent or guardian should
        review them with you.
      </p>

      <h2>2. Your account</h2>
      <p>
        Keep your login details private and tell us at {mail} if you think
        someone else has used your account. You are responsible for activity on
        your account. Provide an email address you control, so you can receive
        account messages.
      </p>

      <h2>3. AI-generated plans: please double-check</h2>
      <p>
        Citrip uses artificial intelligence and third-party data to suggest
        itineraries. Suggestions can be wrong or out of date. Opening hours,
        prices, travel times, weather, availability and whether a place is
        suitable or safe for you can all change.{" "}
        <strong>
          Always confirm important details with the venue or an official source
          before you go
        </strong>
        , and use your own judgement about your safety, health, accessibility
        needs and local laws. Citrip is a planning aid, not a travel agent, and
        we don&apos;t book, sell or guarantee anything on your behalf.
      </p>

      <h2>4. Fair use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>use Citrip for anything illegal, harmful or abusive;</li>
        <li>
          scrape, copy in bulk, or access Citrip with bots or scripts, or try to
          get around usage limits;
        </li>
        <li>
          try to break, overload, reverse-engineer or gain unauthorised access
          to Citrip or other users&apos; data;
        </li>
        <li>resell Citrip or its content without our written permission.</li>
      </ul>
      <p>
        To keep Citrip free and fast for everyone, the free plan includes a
        limited number of new itineraries each month and a limited number of
        changes to each one. We may change those limits.
      </p>

      <h2>5. Third-party services and content</h2>
      <p>
        Place information, photos and travel times come from Google Maps, and
        weather from OpenWeather. That content belongs to those providers and
        its creators. By using Citrip you also agree to the{" "}
        <a href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noreferrer">
          Google Maps / Google Earth Additional Terms of Service
        </a>{" "}
        and acknowledge the{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
          Google Privacy Policy
        </a>
        . Links to other sites are provided for convenience; we aren&apos;t
        responsible for them.
      </p>

      <h2>6. Your content and ours</h2>
      <p>
        You keep ownership of what you enter, such as notes and trip requests.
        You give us permission to store and process it only to provide Citrip
        to you. The Citrip name, design and software belong to us. You may use
        and share itineraries you create for your own personal, non-commercial
        purposes.
      </p>

      <h2>7. Changes and availability</h2>
      <p>
        Citrip is a new, free service. We may add, change or remove features,
        and the service may sometimes be unavailable. If we introduce paid
        features we will tell you first, and you will never be charged without
        agreeing to it.
      </p>

      <h2>8. Ending your use</h2>
      <p>
        You can stop using Citrip at any time and ask us to delete your account
        by emailing {mail}. We may suspend or close accounts that break these
        terms or put the service or other users at risk.
      </p>

      <h2>9. Disclaimers</h2>
      <p>
        Citrip is provided &quot;as is&quot; and &quot;as available&quot;. To
        the fullest extent the law allows, we make no warranties, express or
        implied, including about accuracy, fitness for a particular purpose,
        or that Citrip will be uninterrupted or error-free.
      </p>

      <h2>10. Limitation of liability</h2>
      <p>
        To the fullest extent the law allows, we are not liable for indirect,
        incidental, special or consequential losses, or for losses arising from
        your reliance on an itinerary, such as missed reservations, closed
        venues, travel costs or injury. Our total liability for any claim about
        Citrip is limited to US$50. Some places don&apos;t allow these limits,
        so they may not all apply to you; nothing here limits rights you have
        under consumer law that can&apos;t be waived.
      </p>

      <h2>11. Changes to these terms</h2>
      <p>
        We may update these terms. We will change the date above and, for
        significant changes, let you know in the app or by email. Continuing to
        use Citrip after a change means you accept the new terms.
      </p>

      <h2>12. Contact</h2>
      <p>
        {LEGAL_OPERATOR}, operator of Citrip · {mail}
      </p>
    </LegalPage>
  );
}
