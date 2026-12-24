"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export type ToolCardItem = {
  slug: string;
  name: string;
  desc: string;
  icon: string;
  href: string;
};

function isPlainPrimaryClick(
  event: React.MouseEvent<HTMLElement> | React.PointerEvent<HTMLElement>
) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

function MiniCheck({ muted = false }: { muted?: boolean }) {
  return (
    <span
      className={`inline-block h-2.5 w-4 -rotate-45 border-b-2 border-l-2 ${
        muted ? "border-ink/30" : "border-ink"
      }`}
    />
  );
}

function TrendGraphic() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      <div className="grid w-64 max-w-[82%] grid-cols-2 gap-2">
        <div className="rounded-xl bg-surface p-3 ">
          <p className="text-xs font-bold text-muted">Views</p>
          <p className="mt-1 text-xl font-extrabold">1.2M <span className="text-xs text-emerald-300">+18%</span></p>
        </div>
        <div className="rounded-xl bg-surface p-3 ">
          <p className="text-xs font-bold text-muted">Likes</p>
          <p className="mt-1 text-xl font-extrabold">84K <span className="text-xs text-emerald-300">+9%</span></p>
        </div>
      </div>
      <div className="flex h-16 items-end gap-2">
        {[26, 38, 30, 54, 38, 80, 45, 64].map((h, i) => (
          <span
            key={i}
            className={`w-8 rounded-t-md ${i === 5 ? "bg-[#141414]" : "bg-ink/15"}`}
            style={{ height: h }}
          />
        ))}
      </div>
    </div>
  );
}

function GridGraphic() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-surface p-3 ">
        {Array.from({ length: 9 }).map((_, i) => (
          <span
            key={i}
            className={`h-10 w-10 rounded-lg ${i % 2 ? "bg-ink/15" : "bg-page"} `}
          />
        ))}
      </div>
    </div>
  );
}

function CarouselGraphic() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex w-72 max-w-[86%] items-center gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 flex-1 rounded-xl bg-surface p-2 ">
            <div className={`h-full rounded-lg ${i === 1 ? "bg-ink/15" : "bg-page"}`} />
          </div>
        ))}
      </div>
      <div className="absolute bottom-6 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-1.5 w-5 rounded-full ${i === 0 ? "bg-[#141414]" : "bg-line"}`} />
        ))}
      </div>
    </div>
  );
}

function HandleGraphic({ label }: { label: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <div className="w-72 max-w-[86%] rounded-xl bg-surface p-3 ">
        <p className="text-xs font-semibold text-muted">@{label}</p>
        <div className="mt-2 h-2 rounded-full bg-ink/15" />
      </div>
      <div className="grid w-72 max-w-[86%] grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex h-14 items-center justify-center rounded-xl bg-white">
            <MiniCheck muted={i === 2} />
          </div>
        ))}
      </div>
    </div>
  );
}

function CaptionGraphic() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2">
      {["POV: you found the hook", "Save this before posting", "#fyp #creator"].map((line, i) => (
        <div
          key={line}
          className={`w-72 max-w-[86%] rounded-xl bg-surface px-4 py-2  ${
            i === 0 ? "text-ink" : "text-muted"
          }`}
        >
          <p className="truncate text-sm font-bold">{line}</p>
        </div>
      ))}
    </div>
  );
}

function FormatterGraphic() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="w-72 max-w-[86%] rounded-2xl bg-surface p-4 ">
        <div className="flex gap-2">
          <span className="rounded-lg bg-ink/15 px-3 py-1 text-sm font-extrabold text-ink">B</span>
          <span className="rounded-lg bg-page px-3 py-1 text-sm italic text-ink">I</span>
        </div>
        <div className="mt-4 space-y-2">
          <span className="block h-2 rounded-full bg-ink/15" />
          <span className="block h-2 w-4/5 rounded-full bg-page" />
          <span className="block h-2 w-2/3 rounded-full bg-page" />
        </div>
      </div>
    </div>
  );
}

function YoutubeTitleGraphic() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <div className="w-72 max-w-[86%] rounded-xl bg-surface p-3 ">
        <div className="h-3 w-3/4 rounded-full bg-ink/15" />
        <p className="mt-2 text-xs font-bold text-ink">68 / 70</p>
      </div>
      <div className="grid w-72 max-w-[86%] grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex h-10 items-center gap-2 rounded-lg bg-surface px-3  ">
            <MiniCheck muted={i === 3} />
            <span className="h-2 flex-1 rounded-full bg-page" />
          </div>
        ))}
      </div>
    </div>
  );
}

function TagGraphic() {
  return (
    <div className="flex h-full flex-wrap content-center justify-center gap-2 px-8">
      {["tutorial", "tips", "2026", "guide", "how to", "explained", "best"].map((tag, i) => (
        <span
          key={tag}
          className={`rounded-full px-3 py-1.5 text-sm font-bold ${
            i % 3 === 0 ? "bg-[#141414] text-white" : "bg-surface text-ink "
          }`}
        >
          #{tag}
        </span>
      ))}
    </div>
  );
}

function XBlockerGraphic() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="grid w-72 max-w-[86%] grid-cols-[1fr_1.4fr] gap-3">
        <div className="space-y-2 rounded-xl bg-surface p-3  opacity-50">
          {[0, 1, 2].map((i) => (
            <span key={i} className="block h-8 rounded-lg bg-page" />
          ))}
        </div>
        <div className="flex items-center justify-center rounded-xl bg-white p-4 ">
          <span className="rounded-full bg-surface px-4 py-2 text-sm font-extrabold text-ink">
            Timeline hidden
          </span>
        </div>
      </div>
    </div>
  );
}

function CounterGraphic() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <div className="flex gap-2">
        {["#launch", "#ugc", "#tools"].map((tag) => (
          <span key={tag} className="rounded-full bg-ink/15 px-3 py-1 text-sm font-bold text-ink">
            {tag}
          </span>
        ))}
      </div>
      <div className="grid w-72 max-w-[86%] grid-cols-2 gap-2">
        <div className="rounded-xl bg-surface p-3 ">
          <p className="text-xs text-muted">Characters</p>
          <p className="text-xl font-extrabold">186</p>
        </div>
        <div className="rounded-xl bg-surface p-3 ">
          <p className="text-xs text-muted">Hashtags</p>
          <p className="text-xl font-extrabold">3</p>
        </div>
      </div>
    </div>
  );
}

function GuideGraphic() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="w-64 max-w-[78%] rounded-2xl bg-surface p-3 ">
        <div className="mb-3 h-3 w-1/2 rounded-full bg-[#141414]" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="mb-2 flex items-center gap-3 last:mb-0">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink/15">
              <MiniCheck muted={i === 2} />
            </span>
            <span className="h-2 flex-1 rounded-full bg-page" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ToolGraphic({ slug }: { slug: string }) {
  switch (slug) {
    case "trend-finder":
      return <TrendGraphic />;
    case "instagram-grid-maker":
      return <GridGraphic />;
    case "carousel-splitter":
      return <CarouselGraphic />;
    case "instagram-handle-checker":
      return <HandleGraphic label="creatorname" />;
    case "tiktok-username-checker":
      return <HandleGraphic label="posttrain" />;
    case "tiktok-caption-generator":
      return <CaptionGraphic />;
    case "linkedin-formatter":
      return <FormatterGraphic />;
    case "youtube-title-checker":
      return <YoutubeTitleGraphic />;
    case "youtube-tag-generator":
      return <TagGraphic />;
    case "x-timeline-blocker":
      return <XBlockerGraphic />;
    case "hashtag-counter":
      return <CounterGraphic />;
    default:
      return <GuideGraphic />;
  }
}

/** Tools grouped by the job you came to do; each job has its colour. */
const GROUPS: { title: string; block: string; slugs: string[] }[] = [
  { title: "Write it", block: "bg-block-lilac", slugs: ["tiktok-caption-generator", "linkedin-formatter", "youtube-title-checker", "youtube-tag-generator", "hashtag-counter"] },
  { title: "Make it look right", block: "bg-block-sky", slugs: ["instagram-grid-maker", "carousel-splitter"] },
  { title: "Claim your name", block: "bg-block-pink", slugs: ["instagram-handle-checker", "tiktok-username-checker"] },
  { title: "Plan and focus", block: "bg-block-butter", slugs: [] },
];

export function ToolCardGrid({ tools }: { tools: ToolCardItem[] }) {
  // Anything not named above lands in the last group, so a new tool still shows up.
  const named = new Set(GROUPS.flatMap((g) => g.slugs));
  return (
    <div className="mt-8 flex flex-col gap-10">
      {GROUPS.map((g) => {
        const items = g.slugs.length
          ? g.slugs.flatMap((slug) => tools.find((t) => t.slug === slug) ?? [])
          : tools.filter((t) => !named.has(t.slug));
        return items.length > 0 && (
          <section key={g.title}>
            <h2 className="text-lg font-bold">{g.title}</h2>
            <ToolCards tools={items} block={g.block} />
          </section>
        );
      })}
    </div>
  );
}

function ToolCards({ tools, block }: { tools: ToolCardItem[]; block: string }) {
  const pathname = usePathname();
  const [pendingSlug, setPendingSlug] = useState<string | null>(null);

  useEffect(() => {
    setPendingSlug(null);
  }, [pathname]);

  useEffect(() => {
    if (!pendingSlug) return;
    const timeout = window.setTimeout(() => setPendingSlug(null), 6000);
    return () => window.clearTimeout(timeout);
  }, [pendingSlug]);

  return (
    <div className="mt-4 grid gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((t) => {
        const pending = pendingSlug === t.slug;
        return (
          <Link
            key={t.slug}
            href={t.href}
            aria-busy={pending}
            onPointerDown={(event) => {
              if (!isPlainPrimaryClick(event)) return;
              if (t.href === pathname) return;
              setPendingSlug(t.slug);
            }}
            onClick={(event) => {
              if (!isPlainPrimaryClick(event)) return;
              if (t.href === pathname) return;
              setPendingSlug(t.slug);
            }}
            className="group"
          >
            <div className={`relative h-44 overflow-hidden rounded-2xl ${block} text-[#141414]`}>
              <div className="h-full transition-transform duration-200 ease-out group-hover:-translate-y-1">
                <ToolGraphic slug={t.slug} />
              </div>
              {pending && (
                <div className="absolute inset-0 flex items-center justify-center bg-surface/70">
                  <span className="text-sm font-bold">Opening…</span>
                </div>
              )}
            </div>
            <p className="mt-3 font-bold">{t.name}</p>
            <p className="mt-0.5 text-sm text-muted">{t.desc}</p>
          </Link>
        );
      })}
    </div>
  );
}
