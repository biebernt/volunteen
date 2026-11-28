import type { Metadata } from "next";
import { LegalShell } from "@/components/LegalShell";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <LegalShell
      title="Terms of use"
      updated="November 2026"
      intro="These terms cover your use of the VOLUNTEEN platform: the member area, the Quest board and the VOLUNTEEN HQ tools. By creating an account you agree to them."
    >
      <h2>1. Who we are</h2>
      <p>
        VOLUNTEEN is a youth-led non-profit organisation that connects young people with supervised
        volunteering activities (“Quests”) delivered with partner organisations. The platform is the
        tool we use to organise that work.
      </p>

      <h2>2. Accounts</h2>
      <ul>
        <li>You must be at least 13 years old to hold an account.</li>
        <li>
          If you are under 18, a parent or guardian must authorise your participation. This is
          recorded on your account and can be reviewed by HQ.
        </li>
        <li>You are responsible for keeping your password private and for activity on your account.</li>
        <li>One account per person. Do not create accounts for other people.</li>
        <li>
          HQ may suspend an account that breaks these terms, endangers other participants, or
          repeatedly registers for Quests without attending.
        </li>
      </ul>

      <h2>3. Registering for Quests</h2>
      <ul>
        <li>Registration is a request to take part, not a guarantee of a place.</li>
        <li>
          Some Quests review registrations before confirming them. When a Quest is full, you can join
          the waitlist and we may promote you if a place opens.
        </li>
        <li>
          If you cannot attend, cancel your registration as early as possible so the place can go to
          someone else.
        </li>
        <li>
          Quests have minimum ages, capacity limits and requirements set by the partner organisation.
          These exist for safety and are not negotiable.
        </li>
      </ul>

      <h2>4. Hours, levels and badges</h2>
      <ul>
        <li>
          Volunteering hours are only recorded after an organiser confirms attendance and validates
          your participation. Nothing is self-reported.
        </li>
        <li>
          Levels and badges are recognition, not currency. They have no monetary value and cannot be
          transferred.
        </li>
        <li>
          The two highest levels (Quest Leader, Game Master) are awarded by the team for organising and
          leading activities. They cannot be earned by accumulating hours.
        </li>
        <li>
          If a validation was recorded in error, HQ may correct or reverse it.
        </li>
      </ul>

      <h2>5. Behaviour</h2>
      <ul>
        <li>Treat other volunteers, staff and the people you support with respect.</li>
        <li>
          Do not harass, bully, film or photograph anyone without consent, or share another person’s
          personal information.
        </li>
        <li>
          Do not attend a Quest under the influence of alcohol or drugs, and do not bring weapons or
          anything that could endanger others.
        </li>
        <li>
          Follow the instructions of supervisors. If you feel unsafe, tell a supervisor immediately —
          you will never be penalised for stopping an activity on safety grounds.
        </li>
      </ul>

      <h2>6. Content you upload</h2>
      <p>
        You keep ownership of your profile picture, bio and other content. By uploading it you give
        VOLUNTEEN permission to display it inside the platform. Do not upload images of other people
        without their consent, and never upload images of children or vulnerable people from
        activities.
      </p>

      <h2>7. Platform availability and liability</h2>
      <p>
        We work to keep the platform available and accurate, but it is provided “as is”. VOLUNTEEN is
        not liable for indirect losses arising from platform downtime. Nothing in these terms limits
        liability that cannot be limited by law, and nothing here reduces your statutory rights as a
        consumer or volunteer.
      </p>

      <h2>8. Changes</h2>
      <p>
        We may update these terms as the organisation grows. Material changes will be announced in the
        member area before they take effect.
      </p>
    </LegalShell>
  );
}
