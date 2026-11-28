import type { Metadata } from "next";
import { LegalShell } from "@/components/LegalShell";

export const metadata: Metadata = { title: "Participation & safeguarding policy" };

export default function ParticipationPolicyPage() {
  return (
    <LegalShell
      title="Participation & safeguarding"
      updated="November 2026"
      intro="VOLUNTEEN exists so that young people can do meaningful things safely. This policy explains how activities are supervised, how guardian authorisation works, and what happens if something goes wrong."
    >
      <h2>1. Minimum ages and eligibility</h2>
      <p>
        Each Quest sets its own minimum age and requirements, based on the activity and the risk
        assessment done with the partner organisation. The platform enforces these at registration:
        you cannot register for a Quest below its minimum age.
      </p>

      <h2>2. Guardian authorisation</h2>
      <ul>
        <li>
          Members under 18 need a guardian authorisation before registering for their first Quest.
        </li>
        <li>
          The authorisation is recorded once on the account, with the guardian’s name and email, and
          covers subsequent Quests. HQ can review and revoke it.
        </li>
        <li>
          Members under 16 additionally need their guardian to be reachable by phone for the duration
          of any activity. This is confirmed by the organising partner.
        </li>
        <li>
          If a guardian withdraws authorisation, the account is restricted from registering for new
          Quests until it is renewed.
        </li>
      </ul>

      <h2>3. Supervision ratios</h2>
      <ul>
        <li>Every Quest has a named adult supervisor present for the full activity.</li>
        <li>
          Activities with volunteers under 16 run at a minimum ratio of one adult per eight young
          people. Under-18 activities never run without two adults present.
        </li>
        <li>
          Supervisors are briefed by the partner organisation and have first-aid cover for the
          duration of the activity.
        </li>
      </ul>

      <h2>4. What we never allow</h2>
      <ul>
        <li>Unsupervised contact between a minor and an adult they met through VOLUNTEEN.</li>
        <li>Direct messaging between members on the platform.</li>
        <li>Volunteers entering a private home as part of an activity.</li>
        <li>Transporting minors in a volunteer’s own vehicle.</li>
        <li>Photographing or filming participants without explicit consent.</li>
      </ul>

      <h2>5. Safety briefings</h2>
      <p>
        Every Quest publishes its safety information before registration: equipment provided, hazards
        specific to the activity, what to bring, and who to contact. Supervisors repeat the briefing at
        the start of the activity, and anything that makes you uncomfortable is a valid reason to stop.
      </p>

      <h2>6. Reporting a concern</h2>
      <ul>
        <li>
          During an activity: tell the supervisor immediately. They are trained to act on safeguarding
          concerns.
        </li>
        <li>
          After an activity: email{" "}
          <a href={`mailto:${process.env.ORG_EMAIL || "hola@volunteen.org"}`}>
            {process.env.ORG_EMAIL || "hola@volunteen.org"}
          </a>{" "}
          or ask an adult you trust to do it for you. Concerns are reviewed by the safeguarding lead.
        </li>
        <li>
          If someone is in immediate danger, contact emergency services first (112 in Spain).
        </li>
      </ul>

      <h2>7. Responsible participation</h2>
      <p>
        We do not reward overcommitment. Levels recognise consistency, collaboration and
        responsibility — not the number of hours someone can burn through in a month. Volunteers are
        encouraged to take breaks, to say no when they are overloaded, and to prioritise school,
        rest and their own wellbeing. Burnout is not an achievement.
      </p>

      <h2>8. Attendance and reliability</h2>
      <p>
        Registering and not showing up takes a place from someone else. Repeated no-shows lead to a
        conversation with the team and, if unresolved, restrictions on registering for high-demand
        Quests. If something happened that stopped you attending, tell us — we are reasonable people.
      </p>

      <h2>9. Our commitments to you</h2>
      <ul>
        <li>Clear information before you commit to anything.</li>
        <li>No cost to participate. Equipment is provided where the Quest requires it.</li>
        <li>Hours validated within seven days of the activity.</li>
        <li>Your data handled as described in the privacy policy.</li>
        <li>A named person to talk to if something goes wrong.</li>
      </ul>
    </LegalShell>
  );
}
