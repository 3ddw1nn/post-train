import Link from "next/link";
import { platformsForType, type PostType } from "@/lib/platforms";
import { PlatformIconRow } from "./platform-icon";

/** The four post types, each drawn at the shape it takes on a phone — the frame
 *  tells you the format before the label does. */
const FORMATS: { type: PostType; title: string; desc: string }[] = [
  { type: "video", title: "Video", desc: "Short-form, everywhere" },
  { type: "story", title: "Story", desc: "Gone in 24 hours" },
  { type: "image", title: "Image", desc: "One photo or a carousel" },
  { type: "text", title: "Text", desc: "Threads, updates, notes" },
];

function Frame({ type }: { type: PostType }) {
  const base =
    "relative block overflow-hidden rounded-xl border border-primary/40 bg-stage transition-transform duration-200 ease-out group-hover:-translate-y-1";
  if (type === "video")
    return (
      <span className={`${base} h-32 w-[72px]`}>
        <svg viewBox="0 0 24 24" className="absolute inset-0 m-auto h-7 w-7 fill-primary" aria-hidden>
          <path d="M8 5v14l11-7L8 5Z" />
        </svg>
        <span className="absolute bottom-3 left-2 h-1 w-8 rounded-full bg-ink/60" />
        <span className="absolute bottom-1.5 left-2 h-1 w-5 rounded-full bg-ink/30" />
      </span>
    );
  if (type === "story")
    return (
      <span className={`${base} h-32 w-[72px]`}>
        <span className="absolute inset-x-2 top-2 flex gap-1">
          <span className="h-0.5 flex-1 rounded-full bg-primary" />
          <span className="h-0.5 flex-1 rounded-full bg-ink/30" />
          <span className="h-0.5 flex-1 rounded-full bg-ink/30" />
        </span>
        <span className="absolute left-2 top-4 h-3 w-3 rounded-full bg-primary" />
        <span className="absolute inset-x-2 bottom-2 h-4 rounded-full border border-ink/30" />
      </span>
    );
  if (type === "image")
    return (
      <span className="relative block">
        <span className="absolute left-3 top-2 h-[100px] w-20 rounded-xl border border-line bg-raised" aria-hidden />
        <span className={`${base} h-[100px] w-20`}>
          <svg viewBox="0 0 80 100" className="absolute inset-0 h-full w-full" aria-hidden>
            <circle cx="56" cy="28" r="9" className="fill-primary" />
            <path d="M0 84 26 54l18 20 14-14 22 24v16H0Z" className="fill-primary/40" />
          </svg>
        </span>
      </span>
    );
  return (
    <span className={`${base} flex h-20 w-28 flex-col justify-center gap-2 px-3`}>
      <span className="h-1.5 w-full rounded-full bg-ink/70" />
      <span className="h-1.5 w-4/5 rounded-full bg-ink/40" />
      <span className="flex items-center gap-1">
        <span className="h-1.5 w-2/5 rounded-full bg-ink/40" />
        <span className="h-3 w-0.5 bg-primary" />
      </span>
    </span>
  );
}

export function FormatTiles({ query = "", showPlatforms = false }: { query?: string; showPlatforms?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {FORMATS.map((f) => (
        <li key={f.type}>
          <Link
            href={`/dashboard/create/${f.type}${query}`}
            className="group card flex h-full flex-col p-4 transition-colors hover:border-primary/60 hover:bg-raised"
          >
            <span className="flex h-36 items-end justify-center">
              <Frame type={f.type} />
            </span>
            <span className="mt-4 font-display text-lg font-bold">{f.title}</span>
            <span className="text-sm text-muted">{f.desc}</span>
            {showPlatforms && (
              <span className="mt-auto flex flex-wrap pt-4">
                <PlatformIconRow ids={platformsForType(f.type).map((p) => p.id)} size={14} />
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
