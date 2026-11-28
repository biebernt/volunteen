import type { Metadata } from "next";
import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getAchievements, getCategories, getMember } from "@/lib/data";
import { getProgress } from "@/lib/gamification";
import { ageFromBirthDate, formatStamp } from "@/lib/time";
import { Avatar, Badge, StatCard } from "@/components/ui";
import { BirthDateForm, GuardianForm, PasswordForm, ProfileForm } from "@/components/ProfileForms";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const session = await requireMember();
  const member = getMember(session.id);
  if (!member) notFound();

  const progress = getProgress(getDb(), session.id);
  const achievements = getAchievements(session.id);
  const earned = achievements.filter((item) => item.earned_at);
  const categories = getCategories();
  const age = ageFromBirthDate(member.birth_date);
  const isMinor = age !== null && age < 18;

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">Member profile</span>
          <h1 className="page-title">Your public card</h1>
          <p className="page-sub">
            This is what other members see. Your email, date of birth, guardian details and city are
            never shown to other members.
          </p>
        </div>
        <Link className="btn btn-outline" href="/dashboard/achievements">
          Achievements
        </Link>
      </div>

      <div className="card card-pad mb-2">
        <div className="row" style={{ gap: "1.1rem" }}>
          <Avatar name={member.name} src={member.avatar_url} id={member.id} size="lg" />
          <div style={{ flex: 1, minWidth: 200 }}>
            <div className="row" style={{ gap: "0.5rem" }}>
              <h2 style={{ fontSize: "1.6rem", lineHeight: 1 }}>{member.name}</h2>
              <Badge tone="badge-teal">
                {progress.level.icon} {progress.level.name}
              </Badge>
            </div>
            <p className="tiny muted mt-1">
              @{member.username} · {member.location ?? "No city set"} · Member since{" "}
              {formatStamp(member.created_at)}
              {isMinor ? " · Under 18" : ""}
            </p>
            <p className="small muted mt-1" style={{ maxWidth: "66ch" }}>
              {member.bio || "No bio yet. Add one so people know what you are into."}
            </p>
            {member.interests ? (
              <div className="chips mt-1">
                {member.interests.split(",").map((interest) => (
                  <span className="chip" key={interest}>
                    {interest.trim()}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid grid-4 mb-3">
        <StatCard label="Validated Quests" value={progress.completed} icon="🎯" />
        <StatCard label="Verified hours" value={progress.hours} icon="⏱" />
        <StatCard label="Badges" value={earned.length} icon="🏅" />
        <StatCard label="Causes explored" value={progress.categories} icon="🌍" />
      </div>

      <div className="grid dash-grid">
        <section className="card card-pad">
          <h2 style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>Edit profile</h2>
          <ProfileForm user={member} categories={categories} />
        </section>

        <div className="stack">
          <section className="card card-pad">
            <div className="row-between mb-1">
              <h2 style={{ fontSize: "1.1rem" }}>Guardian authorisation</h2>
              {member.guardian_consent ? <Badge tone="badge-teal">On file</Badge> : <Badge tone="badge-yellow">Missing</Badge>}
            </div>
            <GuardianForm
              guardianName={member.guardian_name}
              guardianEmail={member.guardian_email}
              consent={member.guardian_consent}
              isMinor={isMinor}
            />
          </section>

          <section className="card card-pad">
            <h2 style={{ fontSize: "1.1rem", marginBottom: "0.7rem" }}>Date of birth</h2>
            <BirthDateForm birthDate={member.birth_date} />
          </section>

          <section className="card card-pad">
            <h2 style={{ fontSize: "1.1rem", marginBottom: "0.7rem" }}>Account security</h2>
            <PasswordForm />
            <div className="divider" />
            <p className="tiny muted-2">
              Email <span className="mono">{member.email}</span>
              <br />
              Signing out everywhere? Change your password — all other sessions are revoked.
            </p>
          </section>

          <section className="card card-pad">
            <h2 style={{ fontSize: "1.1rem", marginBottom: "0.6rem" }}>Privacy</h2>
            <ul className="list-check tiny muted">
              <li>Other members see your name, username, picture, bio and level.</li>
              <li>Your email, birth date, city and guardian details stay private.</li>
              <li>There is no direct messaging on VOLUNTEEN by design.</li>
            </ul>
            <Link className="btn btn-ghost btn-sm mt-1" href="/privacy">
              Read the privacy policy →
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
