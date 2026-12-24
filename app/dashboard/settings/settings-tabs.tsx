"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icons";

const TABS = [
  { label: "Account", href: "/dashboard/settings", icon: "users" },
  { label: "Queue", href: "/dashboard/settings/queue", icon: "clock" },
  { label: "Workspace", href: "/dashboard/settings/workspace", icon: "home" },
  { label: "Usage", href: "/dashboard/settings/usage", icon: "chart" },
  { label: "Billing", href: "/dashboard/settings/billing", icon: "card" },
  { label: "Plans", href: "/dashboard/settings/plans", icon: "stack" },
];

export function SettingsTabs({ showPlans }: { showPlans: boolean }) {
  const path = usePathname();
  return (
    <nav
      aria-label="Settings"
      className="-mx-4 flex gap-1 overflow-x-auto px-4 lg:sticky lg:top-20 lg:mx-0 lg:flex-col lg:self-start lg:px-0"
    >
      {TABS.filter((t) => showPlans || t.label !== "Plans").map((t) => (
        <Link
          key={t.href}
          href={t.href}
          // On phones the row scrolls: start with the current tab in view.
          ref={(el) => {
            if (el && path === t.href) el.parentElement!.scrollLeft = el.offsetLeft - 80;
          }}
          aria-current={path === t.href ? "page" : undefined}
          className={`flex items-center gap-2.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            path === t.href ? "bg-ink text-page" : "text-muted hover:bg-raised hover:text-ink"
          }`}
        >
          <Icon name={t.icon} size={15} className="max-lg:hidden" /> {t.label}
        </Link>
      ))}
    </nav>
  );
}
