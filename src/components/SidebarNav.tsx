"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string; icon: string };

export function SidebarNav({ items, label }: { items: NavItem[]; label?: string }) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/dashboard" || href === "/hq") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {label ? <div className="sidebar-label">{label}</div> : null}
      <nav className="sidebar-nav" aria-label={label ?? "Section"}>
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="sidebar-link"
            data-active={isActive(item.href)}
          >
            <span className="ico" aria-hidden="true">
              {item.icon}
            </span>
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
