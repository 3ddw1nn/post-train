import Link from "next/link";
import { requireOnboardedUser } from "@/lib/auth";
import { getSubscription } from "@/lib/billing";
import { studioAccess } from "@/lib/entitlements";
import { platformsForType, type PostType } from "@/lib/platforms";
import { Icon } from "@/components/icons";
import { PlatformIconRow } from "@/components/platform-icon";

export const metadata = { title: "Content Studio" };

const BLOCKS = ["bg-block-butter", "bg-block-pink", "bg-block-sky", "bg-block-butter"];
const CREATORS = ["maya", "leo", "priya", "jordan"];

const TEMPLATES: {
  id: string;
  title: string;
  desc: string;
  postType: PostType;
  preview: React.ReactNode;
}[] = [
  {
    // The persisted template slug stays "fade-in" (studio_jobs/studio_drafts
    // rows already carry it); "video-editor" is a friendlier URL alias.
    id: "video-editor",
    title: "Video Editor",
    desc: "Trim, reorder, and drop a transition on every cut.",
    postType: "video",
    preview: (
      <span className="relative flex w-full max-w-48 flex-col gap-1.5">
        <span className="flex gap-1">
          <span className="h-9 flex-[3] rounded-md bg-primary" />
          <span className="h-9 flex-[2] rounded-md bg-primary/60" />
          <span className="h-9 flex-[4] rounded-md bg-primary/35" />
        </span>
        <span className="ml-6 h-3.5 w-2/3 rounded bg-ink/25" />
        <span className="h-3.5 w-full rounded bg-ink/15" />
        <span className="absolute -inset-y-2 left-[45%] w-0.5 rounded-full bg-ink" />
      </span>
    ),
  },
  {
    id: "grid-2x2",
    title: "2x2 Grid Video",
    desc: "Four clips playing at once in one frame.",
    postType: "video",
    preview: (
      <span className="grid h-32 w-[72px] grid-cols-2 gap-0.5 overflow-hidden rounded-xl">
        {CREATORS.map((c) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={c} src={`/ai-personas/${c}.webp`} alt="" className="h-full min-h-0 w-full object-cover" />
        ))}
      </span>
    ),
  },
  {
    id: "slideshow",
    title: "Slideshow",
    desc: "Your photos in a proven slide structure, with hook text on each one.",
    postType: "image",
    preview: (
      <span className="flex gap-2">
        {["Hook", "Story", "Payoff"].map((label, i) => (
          <span
            key={label}
            className={`flex h-28 w-[72px] items-center justify-center rounded-xl text-xs font-bold ${
              i === 0 ? "bg-primary text-primary-contrast" : "bg-white"
            }`}
          >
            {label}
          </span>
        ))}
      </span>
    ),
  },
  {
    id: "thumbnail",
    title: "Thumbnail Maker",
    desc: "Upload a background, grab a video frame, or generate one, then attach it to a video.",
    postType: "image",
    preview: (
      <span className="relative block aspect-video h-28 overflow-hidden rounded-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ai-personas/jordan.webp" alt="" className="h-full w-full object-cover object-[50%_28%]" />
        <span className="absolute bottom-2 left-2 rounded bg-primary px-1.5 py-0.5 font-display text-sm font-extrabold text-primary-contrast">
          Watch this
        </span>
      </span>
    ),
  },
];

export default async function StudioPage() {
  const user = await requireOnboardedUser();
  const sub = await getSubscription(user.id);
  const unlocked = studioAccess(sub);

  const href = (id: string) => (unlocked ? `/dashboard/content-studio/${id}` : "/dashboard/settings/plans");

  return (
    <div className="fade-up">
      <h1 className="text-3xl font-bold sm:text-4xl">Content Studio</h1>
      <p className="mt-1.5 text-muted">Start from a template. Finish with something ready to post.</p>

      <Link
        href={href("ai-ugc")}
        className="group mt-8 grid overflow-hidden rounded-[var(--radius-card)] bg-block-lilac text-[#141414] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
      >
        <span className="flex flex-col items-start p-6 sm:p-8">
          <span className="font-display text-2xl font-bold sm:text-3xl">AI UGC Video Studio</span>
          <span className="mt-2 max-w-sm">
            Pick an AI creator, write the hook, add your CTA clip. Get a talking video back.
          </span>
          <span className="mt-4">
            <PlatformIconRow ids={platformsForType("video").map((p) => p.id)} size={15} />
          </span>
          <span className="btn-primary mt-6 md:mt-auto">
            {unlocked ? "Pick a creator" : (<><Icon name="lock" size={14} /> Upgrade to use</>)}
          </span>
        </span>
        <span className="grid h-56 grid-cols-4 gap-1 md:h-80">
          {CREATORS.map((c) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={c} src={`/ai-personas/${c}.webp`} alt="" className="h-full min-h-0 w-full object-cover object-[50%_25%]" />
          ))}
        </span>
      </Link>

      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {TEMPLATES.map((t, i) => (
          <li key={t.id}>
            <Link
              href={href(t.id)}
              className="card flex h-full flex-col overflow-hidden transition-colors hover:border-ink/30"
            >
              <span className={`flex h-52 items-center justify-center px-6 text-[#141414] ${BLOCKS[i]}`}>{t.preview}</span>
              <span className="flex flex-1 flex-col p-5">
                <span className="flex items-center gap-2 font-display text-lg font-bold">
                  {t.title}
                  {!unlocked && <Icon name="lock" size={14} className="text-muted" />}
                </span>
                <span className="mt-1 text-sm text-muted">{t.desc}</span>
                <span className="mt-auto pt-4">
                  <PlatformIconRow ids={platformsForType(t.postType).map((p) => p.id)} size={14} />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
