import type { ReactNode } from "react";
import { avatarTone, initials, percent, statusLabel, statusTone } from "@/lib/utils";
import Link from "next/link";

export function Badge({
  children,
  tone = "",
  dot = false,
  className = "",
}: {
  children: ReactNode;
  tone?: string;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span className={`badge ${tone} ${dot ? "badge-dot" : ""} ${className}`.trim()}>{children}</span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`badge ${statusTone(status)}`}>
      {status === "pending" ? "Awaiting review" : statusLabel(status)}
    </span>
  );
}

export function Avatar({
  name,
  src,
  id = 0,
  size = "sm",
}: {
  name: string;
  src?: string | null;
  id?: number;
  size?: "sm" | "lg";
}) {
  return (
    <span className={`avatar ${avatarTone(id)} ${size === "lg" ? "avatar-lg" : ""}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" />
      ) : (
        initials(name)
      )}
    </span>
  );
}

export function Progress({ value, tone = "" }: { value: number; tone?: string }) {
  return (
    <div className={`progress ${tone}`.trim()} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function StatCard({
  label,
  value,
  foot,
  icon,
}: {
  label: string;
  value: ReactNode;
  foot?: ReactNode;
  icon?: string;
}) {
  return (
    <div className="stat">
      {icon ? <span className="stat-icon">{icon}</span> : null}
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {foot ? <div className="stat-foot">{foot}</div> : null}
    </div>
  );
}

export function EmptyState({
  icon = "✦",
  title,
  children,
  action,
}: {
  icon?: string;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <h4>{title}</h4>
      {children ? <p>{children}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function SectionHead({
  kicker,
  title,
  children,
  aside,
}: {
  kicker?: string;
  title: string;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="section-head">
      <div>
        {kicker ? <span className="kicker">{kicker}</span> : null}
        <h2>{title}</h2>
        {children ? <p>{children}</p> : null}
      </div>
      {aside}
    </div>
  );
}

export function Bars({
  data,
  tone = "",
  unit = "",
}: {
  data: { label: string; value: number }[];
  tone?: string;
  unit?: string;
}) {
  const max = Math.max(1, ...data.map((item) => item.value));
  return (
    <div className="bars">
      {data.map((item) => (
        <div className="bar-col" key={item.label}>
          <span className="bar-value">
            {item.value}
            {unit}
          </span>
          <div
            className={`bar ${tone}`.trim()}
            style={{ height: `${Math.max(4, (item.value / max) * 100)}%` }}
            title={`${item.label}: ${item.value}${unit}`}
          />
          <span className="bar-label">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export function MeterList({
  data,
}: {
  data: { label: string; value: number; total?: number }[];
}) {
  const max = Math.max(1, ...data.map((item) => item.total ?? item.value));
  return (
    <div>
      {data.map((item) => (
        <div className="meter-row" key={item.label}>
          <span className="muted">{item.label}</span>
          <span className="meter-track">
            <i style={{ width: `${percent(item.value, item.total ?? max)}%` }} />
          </span>
          <span className="val">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

export function Pill({ children, icon }: { children: ReactNode; icon?: string }) {
  return (
    <span className="pill">
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      {children}
    </span>
  );
}

export function CtaLink({
  href,
  children,
  variant = "primary",
  size = "",
  block = false,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "pink" | "outline" | "ghost";
  size?: "sm" | "lg" | "";
  block?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`btn btn-${variant} ${size ? `btn-${size}` : ""} ${block ? "btn-block" : ""}`.trim()}
    >
      {children}
    </Link>
  );
}
