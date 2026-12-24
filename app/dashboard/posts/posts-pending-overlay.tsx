"use client";

import { usePendingNav } from "@/lib/use-pending-nav";
import { GallerySkeleton, SkeletonBlock } from "@/components/skeleton";

/** Instant skeleton over the list area for any internal /dashboard/posts link click —
 *  tabs, filters, period pills, pagination — while the real navigation is in flight. */
export function PostsPendingOverlay() {
  const pending = usePendingNav("/dashboard/posts");
  if (!pending) return null;

  return (
    <div className="absolute inset-0 z-20 bg-surface">
      <SkeletonBlock className="mb-8 h-6 w-56" />
      <GallerySkeleton count={4} />
    </div>
  );
}
