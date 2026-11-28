import Link from "next/link";
import type { ReactNode } from "react";
import { getSessionUser } from "@/lib/auth";
import { signOutAction } from "@/actions/auth";
import { Brand } from "./Logo";
import { SidebarNav, type NavItem } from "./SidebarNav";
import { Avatar } from "./ui";

const MEMBER_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "◈" },
  { href: "/dashboard/quests", label: "Quest Explorer", icon: "🗺" },
  { href: "/dashboard/log", label: "Quest Log", icon: "📜" },
  { href: "/dashboard/achievements", label: "Achievements", icon: "🏆" },
  { href: "/dashboard/profile", label: "Profile", icon: "👤" },
];

const HQ_ITEMS: NavItem[] = [
  { href: "/hq", label: "Overview", icon: "◈" },
  { href: "/hq/quests", label: "Quests", icon: "🎯" },
  { href: "/hq/registrations", label: "Registrations", icon: "✅" },
  { href: "/hq/members", label: "Members", icon: "👥" },
  { href: "/hq/partners", label: "Partners", icon: "🤝" },
  { href: "/hq/achievements", label: "Badges & levels", icon: "🏅" },
  { href: "/hq/analytics", label: "Analytics", icon: "📊" },
];

export async function Shell({
  variant,
  children,
  subtitle,
}: {
  variant: "member" | "hq";
  children: ReactNode;
  subtitle?: string;
}) {
  const user = await getSessionUser();
  const items = variant === "hq" ? HQ_ITEMS : MEMBER_ITEMS;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="row-between" style={{ gap: "0.5rem" }}>
          <Link href={variant === "hq" ? "/hq" : "/dashboard"} aria-label="VOLUNTEEN">
            <Brand size={28} suffix={variant === "hq" ? "HQ" : undefined} />
          </Link>
          <form action={signOutAction} className="mobile-only">
            <button className="btn btn-ghost btn-sm" type="submit" title="Sign out" aria-label="Sign out">
              ⏻
            </button>
          </form>
        </div>

        <SidebarNav items={items} label={variant === "hq" ? "Control centre" : "Member area"} />

        <div className="sidebar-foot" style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          <div className="hairline" />
          {user ? (
            <Link href="/dashboard/profile" className="row" style={{ gap: "0.6rem", flexWrap: "nowrap" }}>
              <Avatar name={user.name} src={user.avatar_url} id={user.id} />
              <span style={{ minWidth: 0 }}>
                <span className="tiny" style={{ fontWeight: 600, display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {user.name}
                </span>
                <span className="tiny muted-2">@{user.username}</span>
              </span>
            </Link>
          ) : null}
          <div className="stack-sm" style={{ gap: "0.25rem" }}>
            {variant === "hq" ? (
              <Link className="btn btn-ghost btn-sm" href="/dashboard" style={{ justifyContent: "flex-start" }}>
                ← Member area
              </Link>
            ) : user?.role === "admin" ? (
              <Link className="btn btn-ghost btn-sm" href="/hq" style={{ justifyContent: "flex-start" }}>
                ⚡ VOLUNTEEN HQ
              </Link>
            ) : null}
            <Link className="btn btn-ghost btn-sm" href="/" style={{ justifyContent: "flex-start" }}>
              🌐 Public site
            </Link>
            <form action={signOutAction}>
              <button className="btn btn-ghost btn-sm" type="submit" style={{ justifyContent: "flex-start", width: "100%" }}>
                ⏻ Sign out
              </button>
            </form>
          </div>
          {subtitle ? <p className="tiny muted-2">{subtitle}</p> : null}
        </div>
      </aside>

      <div className="content">{children}</div>
    </div>
  );
}
