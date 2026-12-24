import Link from "next/link";
import { PLATFORMS } from "@/lib/platforms";
import { PlatformIcon } from "@/components/platform-icon";
import { Icon } from "@/components/icons";

export const metadata = {
  title: "Post Train — post once, show up everywhere",
};

const FAQ: [string, string][] = [
  [
    "How do I get in?",
    "Post Train is in closed beta, so new accounts need an invite from us. If you have one, open the link in it to create your account.",
  ],
  [
    "How is Post Train different from the big enterprise schedulers?",
    "We do one job extremely well: get your content onto every platform fast. No bloated inbox suites, no 40-page onboarding. Upload once, pick accounts, post — that's the whole product.",
  ],
  [
    "Which platforms are supported?",
    "Twitter/X, Instagram, LinkedIn, Facebook, TikTok, YouTube, Bluesky, Threads, Pinterest, Tumblr, and Mastodon — with more on the way.",
  ],
  [
    "What counts as a social account?",
    "One profile, page or channel on one platform. Your brand's TikTok and your personal TikTok are two accounts.",
  ],
  [
    "Can I connect multiple accounts on the same platform?",
    "Yes — connect several accounts on each platform and post to all of them at once.",
  ],
  [
    "How do AI video credits work?",
    "The AI UGC Video Studio turns a script and an AI creator into a talking-head video, and those runs use credits. 1 credit renders 5 seconds, so a 15-second video costs 3. Posting, scheduling and analytics use no credits.",
  ],
  [
    "What content types can I post?",
    "Text, images (including carousels), video, and stories (Facebook & Instagram). Per-platform tweaks like YouTube titles or TikTok draft mode are built in.",
  ],
  [
    "Will scheduled posts reach fewer people than posting manually?",
    "No. Posts go out through each platform's official API — the same door the native apps use. Platforms don't penalize API posts.",
  ],
  [
    "Do you store my social media passwords?",
    "Never. Every connection uses the platform's official OAuth sign-in; we only hold revocable tokens.",
  ],
  [
    "How do I get help?",
    "Email ehleedev@gmail.com or use the chat bubble — a human replies fast.",
  ],
];

const CAPTIONS: [string, string][] = [
  ["tiktok", "wait for the last one 😭 #grwm #morningroutine"],
  ["instagram", "Slow mornings, finally. Full routine saved in my highlights."],
  ["linkedin", "I protected my first hour for 30 days. Here is what changed."],
];

const ALSO: { title: string; copy: string }[] = [
  { title: "Batch scheduler", copy: "Turn a folder of clips into a week of scheduled posts in one pass." },
  { title: "Several accounts per platform", copy: "Main, second account, brand page. Post to all of them in one go." },
  { title: "Team workspaces", copy: "Bring in your editor or manager by email. No shared logins." },
  { title: "Official sign-in only", copy: "Every connection uses the platform's own sign-in. We never see a password." },
];

export default function LandingPage() {
  return (
    <>
      <section className="overflow-hidden pt-16 text-center sm:pt-24">
        <div className="px-6">
          <h1 className="mx-auto max-w-4xl text-5xl font-bold leading-[1.02] !tracking-[-0.045em] sm:text-7xl">
            Film it once. Post it everywhere.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted sm:text-xl">
            Plan, tailor and schedule your content for {PLATFORMS.length} social platforms from one calm place.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/#features" className="btn-primary !px-7 !py-3.5 text-base">See how it works</Link>
            <Link href="/signin" className="btn-subtle !px-7 !py-3.5 text-base">Log in</Link>
          </div>
          <p className="mt-4 text-sm text-muted">In closed beta, invite only.</p>
        </div>
        <div className="mx-auto mt-14 max-w-7xl px-3 sm:px-6">
          <div className="relative rounded-3xl bg-block-pink px-4 pt-8 sm:px-12 sm:pt-14">
            <ProductMock />
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-3 py-24 sm:px-6">
        <h2 className="mx-auto max-w-2xl px-3 text-center text-4xl font-bold sm:text-5xl">Less uploading. More making.</h2>
        <div className="mt-14 grid gap-4 lg:grid-cols-6 lg:gap-5">
          <Feature
            className="bg-block-butter lg:col-span-3"
            title="Sound right on every feed"
            copy="Pick every account you own and post to all of them at once. Change the caption for each platform when you need to."
          >
            <CaptionsMock />
          </Feature>
          <Feature
            className="bg-block-sky lg:col-span-3"
            title="Stay consistent on autopilot"
            copy="Set your weekly posting slots once. Every new post grabs the next free one."
          >
            <QueueMock />
          </Feature>
          <Feature
            className="bg-block-lilac lg:col-span-4"
            title="No time to film? Use a studio creator"
            copy="Write a script, pick an AI creator, and get a talking video. Or cut your own clips with the timeline, grid and slideshow templates."
          >
            <CreatorsMock />
          </Feature>
          <Feature
            className="bg-page lg:col-span-2"
            title="Know what landed"
            copy="Views, likes, comments and shares, synced from each platform into one view."
          >
            <AnalyticsMock />
          </Feature>
        </div>

        <dl className="mt-20 grid gap-x-10 gap-y-10 px-3 sm:grid-cols-2 lg:grid-cols-4">
          {ALSO.map((item) => (
            <div key={item.title}>
              <dt className="text-lg font-bold">{item.title}</dt>
              <dd className="mt-1.5 text-muted">{item.copy}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-4xl px-6 pb-24 text-center">
        <figure>
          <blockquote className="text-2xl font-semibold leading-snug tracking-tight sm:text-4xl sm:leading-tight">
            We were spending an hour a day re-uploading the same clips app by app, resizing here,
            retyping captions there. So we built the tool we wanted.
          </blockquote>
          <figcaption className="mt-6 text-muted">The Post Train team</figcaption>
        </figure>
      </section>

      {/* ── Platforms ────────────────────────────────────── */}
      <section id="platforms" className="mx-auto max-w-5xl px-6 pb-24 text-center">
        <h2 className="text-4xl font-bold sm:text-5xl">Every feed you post to</h2>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {PLATFORMS.map((p) => (
            <Link
              key={p.id}
              href={`/${p.slug}`}
              className="flex items-center gap-3 rounded-full border border-line bg-surface px-5 py-3 font-semibold transition-colors hover:border-ink/40"
            >
              <PlatformIcon id={p.id} size={20} /> {p.name}
            </Link>
          ))}
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────── */}
      <section id="faq" className="mx-auto grid max-w-6xl gap-10 px-6 py-24 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-4xl font-bold sm:text-5xl">Questions, answered</h2>
        <div className="divide-y divide-line border-y border-line">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {q}
                <span className="text-muted transition-transform group-open:rotate-180">
                  <Icon name="chevronDown" size={18} />
                </span>
              </summary>
              <p className="mt-3 max-w-prose leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── Developer API ────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="card grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-2 lg:p-12">
          <div>
            <h2 className="text-2xl font-extrabold">Or let your AI agent post for you</h2>
            <p className="mt-3 text-muted">
              Connect Claude with one URL, no key to copy. There is a REST API with signed webhooks
              too.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/mcp" className="btn-dark">Connect Claude</Link>
              <Link href="/agents" className="btn-subtle">Other agents</Link>
              <Link href="/docs/api" className="btn-subtle">API docs</Link>
            </div>
          </div>
          <pre className="overflow-x-auto rounded-2xl bg-well p-5 text-xs leading-relaxed text-primary-dark">
{`curl -X POST https://your-host/api/v1/posts \\
  -H "Authorization: Bearer pt_live_..." \\
  -d '{
    "caption": "new video is up",
    "media_urls": ["https://cdn/site/demo.mp4"],
    "social_accounts": [1, 2, 3],
    "use_queue": true
  }'`}
          </pre>
        </div>
      </section>

      <section className="px-3 pb-6 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center rounded-3xl bg-block-pink px-6 py-20 text-center text-[#141414] sm:py-28">
          <h2 className="max-w-3xl text-4xl font-bold sm:text-6xl">
            Got an invite? Open the link and start posting.
          </h2>
          <Link href="/signin" className="btn-primary mt-9 !px-7 !py-3.5 text-base">Log in</Link>
        </div>
      </section>
    </>
  );
}

function Feature({ title, copy, className, children }: { title: string; copy: string; className: string; children: React.ReactNode }) {
  return (
    <article className={`flex flex-col overflow-hidden rounded-3xl text-[#141414] ${className}`}>
      <div className="p-7 sm:p-9">
        <h3 className="text-2xl font-bold sm:text-3xl">{title}</h3>
        <p className="mt-2.5 max-w-lg">{copy}</p>
      </div>
      <div className="mt-auto px-5 pb-5 sm:px-9 sm:pb-9">{children}</div>
    </article>
  );
}

const face = (name: string) => `/ai-personas/${name}.webp`;
const DOG = "/stock-photo.webp";

// The mocks below are drawn from the real screens. Names and posts are made up.
type MockPost = { time: string; caption: string; ids: string[]; img?: string; tone?: string };
const MOCK_WEEK: { day: string; date: number; posts: MockPost[] }[] = [
  { day: "Mon", date: 9, posts: [{ time: "11:00 AM", caption: "Get ready with me, no talking", ids: ["tiktok", "instagram"], img: face("maya") }] },
  { day: "Tue", date: 10, posts: [{ time: "4:00 PM", caption: "", ids: ["threads", "twitter"], tone: "bg-block-lilac" }, { time: "6:30 PM", caption: "Beach day with Biscuit", ids: ["instagram", "youtube"], img: DOG }] },
  { day: "Wed", date: 11, posts: [{ time: "11:00 AM", caption: "Studio tour, finally", ids: ["youtube", "tiktok"], img: face("leo") }] },
  { day: "Thu", date: 12, posts: [{ time: "9:00 AM", caption: "The blue sweater, five ways", ids: ["instagram", "pinterest"], img: face("priya") }] },
  { day: "Fri", date: 13, posts: [{ time: "4:00 PM", caption: "How I got my first brand deal", ids: ["tiktok", "linkedin"], img: face("jordan") }] },
];
const MOCK_CHANNELS: [string, string, string][] = [["tiktok", "maya.films", "maya"], ["instagram", "mayafilms", "maya"], ["youtube", "MayaFilms", "maya"], ["threads", "mayafilms", "maya"]];

function ProductMock() {
  return (
    <div role="img" aria-label="Post Train calendar showing a week of scheduled posts" className="mx-auto flex h-[430px] max-w-6xl overflow-hidden rounded-t-2xl bg-page text-left text-[#141414] shadow-[0_-8px_60px_rgba(120,20,60,0.22)] sm:h-[560px]">
      <div className="hidden w-52 shrink-0 flex-col p-4 text-sm md:flex">
        <span className="btn-primary !py-2">Create post</span>
        <span className="mt-4 flex flex-col gap-0.5 font-medium text-muted">
          {(["home:Home", "calendar:Calendar", "list:Posts", "sparkles:Studio", "chart:Analytics"]).map((x) => {
            const [icon, label] = x.split(":");
            return (
              <span key={label} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 ${label === "Calendar" ? "bg-surface font-semibold text-ink shadow-sm" : ""}`}>
                <Icon name={icon} size={16} /> {label}
              </span>
            );
          })}
        </span>
        <span className="mt-6 px-2.5 text-xs font-medium text-muted">Channels</span>
        {MOCK_CHANNELS.map(([id, name, img]) => (
          <span key={id} className="mt-2.5 flex items-center gap-2.5 px-2.5 text-muted">
            <span className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={face(img)} alt="" className="h-6 w-6 rounded-full object-cover object-top" />
              <span className="absolute -bottom-1 -right-1 rounded-full bg-surface p-0.5"><PlatformIcon id={id} size={9} /></span>
            </span>
            {name}
          </span>
        ))}
      </div>
      <div className="mt-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-tl-2xl border-l border-t border-line bg-surface">
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-xl font-bold tracking-tight">This week</span>
          <span className="flex rounded-full bg-page p-1 text-xs font-bold">
            <span className="px-3 py-1 text-muted">Month</span>
            <span className="rounded-full bg-ink px-3 py-1 text-page">Week</span>
          </span>
        </div>
        <div className="grid flex-1 grid-cols-[repeat(5,150px)] border-t border-line lg:grid-cols-5">
          {MOCK_WEEK.map((d) => (
            <div key={d.day} className={`min-w-0 border-r border-line p-2 ${d.day === "Wed" ? "bg-primary-soft/50" : ""}`}>
              <p className="px-1 pb-2 text-xs text-muted">{d.day} <span className="font-bold text-ink">{d.date}</span></p>
              {d.posts.map((p) => (
                <div key={p.time} className="mb-2 overflow-hidden rounded-xl border border-line bg-surface">
                  <p className="px-2.5 py-1.5 text-[11px] font-bold tabular-nums">{p.time}</p>
                  {p.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.img} alt="" className="aspect-[4/5] w-full object-cover object-[50%_20%]" />
                  ) : (
                    <p className={`px-3 py-5 text-sm font-bold leading-tight ${p.tone}`}>Posting daily is not a strategy.</p>
                  )}
                  <div className="p-2.5">
                    {p.caption && <p className="mb-2 truncate text-xs">{p.caption}</p>}
                    <span className="flex gap-1.5">{p.ids.map((id) => <PlatformIcon key={id} id={id} size={13} />)}</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CaptionsMock() {
  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-3 rounded-2xl bg-white p-3 shadow-[0_12px_32px_rgba(0,0,0,0.1)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={face("maya")} alt="" className="aspect-[4/5] w-full rounded-xl object-cover" />
      <ul className="flex flex-col gap-3 pr-1 text-xs sm:text-sm">
        {CAPTIONS.map(([id, caption]) => (
          <li key={id} className="border-b border-line pb-3 last:border-0 last:pb-0">
            <span className="mb-1 flex items-center gap-1.5 text-xs font-bold"><PlatformIcon id={id} size={13} /> {PLATFORMS.find((p) => p.id === id)?.name}</span>
            {caption}
          </li>
        ))}
      </ul>
    </div>
  );
}

function QueueMock() {
  const row = (time: string, img: string | null, label: string) => (
    <li key={time + label} className={`flex items-center gap-3 rounded-xl p-2.5 ${img ? "bg-white shadow-[0_6px_18px_rgba(0,0,0,0.08)]" : "border-2 border-dashed border-[#141414]/25"}`}>
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img} alt="" className="h-14 w-11 rounded-lg object-cover object-top" />
      ) : (
        <span className="flex h-14 w-11 items-center justify-center"><Icon name="plus" size={18} /></span>
      )}
      <span className="min-w-0">
        <span className="block text-sm font-bold tabular-nums">{time}</span>
        <span className="block truncate text-sm">{label}</span>
      </span>
    </li>
  );
  return (
    <ul className="flex flex-col gap-2.5">
      {row("Mon, 11:00 AM", face("jordan"), "How I got my first brand deal")}
      {row("Mon, 4:00 PM", DOG, "Beach day with Biscuit")}
      {row("Tue, 11:00 AM", face("priya"), "The blue sweater, five ways")}
      {row("Tue, 4:00 PM", null, "Next free slot")}
    </ul>
  );
}

function CreatorsMock() {
  return (
    <div className="-mb-14 flex justify-center gap-3 sm:-mb-20 sm:gap-4">
      {["leo", "maya", "jordan", "priya"].map((name, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={name}
          src={face(name)}
          alt=""
          className={`aspect-[9/16] w-1/4 max-w-40 rounded-2xl object-cover shadow-[0_12px_32px_rgba(0,0,0,0.18)] ${["-rotate-6 translate-y-5", "-rotate-2", "rotate-2", "rotate-6 translate-y-5"][i]}`}
        />
      ))}
    </div>
  );
}

const BARS = [4, 6, 5, 8, 6, 10, 9, 14];

/** Illustrative, not customer data. */
function AnalyticsMock() {
  return (
    <div className="flex h-52 items-end gap-2" role="img" aria-label="Example chart of views rising over eight weeks">
      {BARS.map((h, i) => (
        <span
          key={i}
          className={`flex-1 rounded-t-lg ${i === BARS.length - 1 ? "bg-(--border-color-primary)" : "bg-block-pink"}`}
          style={{ height: `${(h / 14) * 100}%` }}
        />
      ))}
    </div>
  );
}
