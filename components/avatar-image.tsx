"use client";

import { useState } from "react";

/** A profile picture that gives way to `fallback` when its link is dead. */
export function AvatarImage({ src, alt, fallback }: { src: string; alt: string; fallback: React.ReactNode }) {
  const [failed, setFailed] = useState<string | null>(null);
  if (failed === src) return fallback;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- external, per-user URLs from 4+ platforms; not worth Next/Image's domain allowlist churn
    <img
      src={src}
      alt={alt}
      className="h-full w-full rounded-full object-cover"
      referrerPolicy="no-referrer"
      onError={() => setFailed(src)}
      // It may have failed before React loaded, when onError wasn't listening yet.
      ref={(el) => {
        if (el?.complete && el.naturalWidth === 0) setFailed(src);
      }}
    />
  );
}
