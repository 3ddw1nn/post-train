"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export function PostsTabs({
  tabs,
  activeKey,
}: {
  tabs: { key: string; label: string; href: string }[];
  activeKey: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // Optimistic: flips the instant the tab is clicked, ahead of the real navigation.
  const [optimisticKey, setOptimisticKey] = useState(activeKey);

  useEffect(() => {
    setOptimisticKey(activeKey);
  }, [activeKey, pathname, searchParams]);

  return (
    <div className="flex max-w-full gap-1 overflow-x-auto">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          onClick={() => setOptimisticKey(t.key)}
          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            optimisticKey === t.key
              ? "bg-ink text-page"
              : "text-muted hover:bg-raised hover:text-ink"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );
}
