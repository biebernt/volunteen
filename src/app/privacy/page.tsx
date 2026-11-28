import type { Metadata } from "next";
import { LegalShell } from "@/components/LegalShell";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <LegalShell
      title="Privacy policy"
      updated="November 2026"
      intro="Most of our members are minors, so we collect as little as possible, share nothing publicly by default, and never sell data. This page explains exactly what we hold."
    >
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Account data:</strong> name, username, email, password (stored only as a salted
          scrypt hash), city and date of birth.
        </li>
        <li>
          <strong>Guardian data (under 18 only):</strong> guardian name, email and a record of their
          authorisation.
        </li>
        <li>
          <strong>Participation data:</strong> the Quests you register for, attendance confirmed by an
          organiser, validated hours and any badges you earn.
        </li>
        <li>
          <strong>Profile data you choose to add:</strong> profile picture, short bio and interests.
        </li>
        <li>
          <strong>Technical data:</strong> a session cookie that keeps you signed in, and basic security
          logs.
        </li>
      </ul>

      <h2>What other members can see</h2>
      <p>
        Other members can see your name, username, profile picture, short bio, interests and your
        level. They cannot see your email address, date of birth, city, guardian details, or which
        Quests you registered for unless they were also on that Quest.
      </p>
      <p>
        Administrators can see the full record of your participation because they are responsible for
        validating it and for safeguarding.
      </p>

      <h2>What we never do</h2>
      <ul>
        <li>We never sell or rent personal data.</li>
        <li>We never publish member contact details.</li>
        <li>
          We never provide direct messaging between members, or between minors and adults outside a
          supervised activity.
        </li>
        <li>We never share your data with a partner organisation beyond what the activity requires.</li>
      </ul>

      <h2>Cookies</h2>
      <p>
        We use one essential cookie (<code>vt_session</code>) to keep you signed in. It is HTTP-only,
        same-site and expires after {process.env.SESSION_DAYS || "14"} days. We use no advertising or
        cross-site tracking cookies.
      </p>

      <h2>How long we keep data</h2>
      <ul>
        <li>Account and participation records: while your account is active.</li>
        <li>
          After you ask us to delete your account, we remove your profile and contact data. We may keep
          anonymised aggregate statistics (for example total verified hours), which cannot identify
          you.
        </li>
        <li>Guardian authorisation records are kept while the member is a minor and for two years after.</li>
      </ul>

      <h2>Your rights</h2>
      <p>
        You can request a copy of your data, correct it, or ask us to delete your account at any time
        by writing to {process.env.ORG_EMAIL || "hola@volunteen.org"}. If you are under 18, your
        guardian can make these requests on your behalf. We respond within 30 days.
      </p>

      <h2>Security</h2>
      <p>
        Passwords are hashed with scrypt and a unique salt. Sessions are stored as hashes, are
        HTTP-only, and are revoked when you change your password or your account is suspended.
        Administrative routes check your role on the server for every request — hiding a button is
        never our only protection.
      </p>

      <h2>Contact</h2>
      <p>
        Data protection enquiries:{" "}
        <a href={`mailto:${process.env.ORG_EMAIL || "hola@volunteen.org"}`}>
          {process.env.ORG_EMAIL || "hola@volunteen.org"}
        </a>
        . If you are a minor and something about your data worries you, tell a trusted adult and write
        to us — we will treat it seriously.
      </p>
    </LegalShell>
  );
}
