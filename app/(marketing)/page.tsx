import Link from "next/link";
import { PLATFORMS } from "@/lib/platforms";
import { PlatformIcon } from "@/components/platform-icon";
import { PlanPicker } from "@/components/plan-picker";
import { Icon } from "@/components/icons";
import { PLANS, PLAN_ICON, CREDIT_PACKS, CREDIT_MIN_DOLLARS } from "@/lib/billing-data";
import { studioAiMonthlyCredits, describeCredits } from "@/lib/entitlements";

export const metadata = {
  title: "Post Train — post once, show up everywhere",
};

const FAQ: [string, string][] = [
  [
    "How is Post Train different from the big enterprise schedulers?",
    "We do one job extremely well: get your content onto every platform fast. No per-channel pricing, no bloated inbox suites, no 40-page onboarding. Upload once, pick accounts, post — that's the whole product.",
  ],
  [
    "Which platforms are supported?",
    "Twitter/X, Instagram, LinkedIn, Facebook, TikTok, YouTube, Bluesky, Threads, Pinterest, Tumblr, and Mastodon — with more on the way.",
  ],
  [
    "How many accounts can I connect?",
    "Creator includes 15 connected accounts, Growth 50, and Pro is unlimited. You can spread them across platforms however you like.",
  ],
  [
    "What counts as a social account?",
    "One profile, page or channel on one platform. Your brand's TikTok and your personal TikTok are two accounts.",
  ],
  [
    "Can I connect multiple accounts on the same platform?",
    "Yes — every plan supports multiple accounts per platform, up to your plan's total.",
  ],
  [
    "Is there a limit on posts?",
    "Paid plans are unlimited. The free tier includes 5 posts, and each destination account counts as one — posting once to 4 platforms uses 4.",
  ],
  [
    "How do AI video credits work?",
    "The AI UGC Video Studio turns a script and an AI creator into a talking-head video, and those runs use credits. 1 credit renders 5 seconds, so a 15-second video costs 3. Every paid plan includes a monthly allowance — 60 credits on Creator, 100 on Growth, 200 on Pro — which resets each month. Need more? Top-ups start at $2, never expire, and are only spent once your monthly allowance runs out. Everything else on Post Train (posting, scheduling, analytics) is unlimited and uses no credits.",
  ],
  [
    "Can I get a refund on AI credit top-ups?",
    "Yes, with two conditions: only the single most recent top-up is refundable, and only within 48 hours of buying it. It also has to be unused — once any of those credits have been spent on a render, that purchase can no longer be refunded. A refund removes the corresponding credits from your balance. This is separate from subscription refunds, which are honored within 7 days of any charge, no questions asked.",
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
    "Can I cancel anytime?",
    "Yes, in two clicks from Billing. If you cancel a paid period you keep access until it ends.",
  ],
  [
    "What's the refund policy?",
    "If you're unhappy within 7 days of any charge, we refund it — no interview required.",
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

// One clip, reframed for each feed. Same height, each platform's own ratio.
const REFRAMES: { id: string; ratio: string; label: string }[] = [
  { id: "tiktok", ratio: "9 / 16", label: "9:16" },
  { id: "instagram", ratio: "4 / 5", label: "4:5" },
  { id: "linkedin", ratio: "1 / 1", label: "1:1" },
  { id: "youtube", ratio: "16 / 9", label: "16:9" },
];

const CAPTIONS: [string, string][] = [
  ["tiktok", "wait for the last one 😭 #grwm #morningroutine"],
  ["instagram", "Slow mornings, finally. Full routine saved in my highlights."],
  ["linkedin", "I protected my first hour for 30 days. Here is what changed."],
];

const ALSO: { title: string; copy: string }[] = [
  { title: "Batch scheduler", copy: "Turn a folder of clips into a week of scheduled posts in one pass." },
  { title: "Several accounts per platform", copy: "Main, second account, brand page. Every plan supports them, and Pro removes the cap." },
  { title: "Team workspaces", copy: "Bring in your editor or manager by email. No shared logins." },
  { title: "Official sign-in only", copy: "Every connection uses the platform's own sign-in. We never see a password." },
];

export default function LandingPage() {
  return (
    <>
      {/* ── Hero: one clip, every shape ──────────────────── */}
      <section className="overflow-hidden pb-20 pt-14 lg:pt-20">
        <div className="mx-auto grid max-w-6xl items-end gap-8 px-6 lg:grid-cols-[1.4fr_1fr]">
          <h1 className="text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
            Film it once.
            <br />
            Post it everywhere.
          </h1>
          <div>
            <p className="max-w-md text-lg text-muted">
              Post Train sends your content to {PLATFORMS.length} social platforms from one place,
              with the right crop, caption and time for each.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/create-account" className="btn-primary !px-6 !py-3 text-base">
                Try it for free
              </Link>
              <Link href="/#pricing" className="btn-subtle !px-6 !py-3 text-base">
                See pricing
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted">
              7-day free trial. $0.00 due today, cancel anytime.
            </p>
          </div>
        </div>

        <ul
          className="mt-14 flex gap-3 overflow-x-auto pb-2 pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] pr-6 [scrollbar-width:none] sm:gap-4"
          aria-label="The same clip, cropped for four platforms"
        >
          {REFRAMES.map((f) => (
            <li key={f.id} className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/ai-personas/maya.webp"
                alt=""
                className="reframe h-72 rounded-3xl object-cover object-[50%_22%] sm:h-[304px]"
                style={{ aspectRatio: f.ratio }}
              />
              <p className="mt-3 flex items-center gap-2 text-sm font-semibold">
                <PlatformIcon id={f.id} size={16} />
                {PLATFORMS.find((p) => p.id === f.id)?.name}
                <span className="font-normal tabular-nums text-muted">{f.label}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* ── What it does ─────────────────────────────────── */}
      <section id="features" className="mx-auto max-w-6xl px-6 pb-24">
        <h2 className="max-w-2xl text-3xl font-extrabold sm:text-4xl">
          Less uploading. More making.
        </h2>
        <div className="mt-10 grid gap-4 lg:grid-cols-12">
          <article className="card flex flex-col gap-8 p-6 sm:p-8 lg:col-span-7">
            <div>
              <h3 className="text-2xl font-bold">Sound right on every feed</h3>
              <p className="mt-2 max-w-md text-muted">
                Pick every account you own and post to all of them at once. Change the caption
                per platform, or per account, when you need to.
              </p>
            </div>
            <ul className="mt-auto flex flex-col gap-2">
              {CAPTIONS.map(([id, caption]) => (
                <li key={id} className="flex items-start gap-3 rounded-2xl bg-page px-4 py-3 text-sm">
                  <PlatformIcon id={id} size={18} className="mt-0.5 shrink-0" />
                  {caption}
                </li>
              ))}
            </ul>
          </article>

          <article className="flex flex-col gap-8 rounded-[var(--radius-card)] bg-primary p-6 text-primary-contrast sm:p-8 lg:col-span-5">
            <div>
              <h3 className="text-2xl font-bold">Stay consistent on autopilot</h3>
              <p className="mt-2">
                Set your weekly posting slots once. Every new post grabs the next free one.
              </p>
            </div>
            <QueueMock />
          </article>

          <article className="card flex flex-col gap-8 p-6 sm:p-8 lg:col-span-5">
            <div>
              <h3 className="text-2xl font-bold">See the whole month</h3>
              <p className="mt-2 text-muted">
                Scheduled, drafts and published in one calendar, with results and share links
                for every post.
              </p>
            </div>
            <CalendarMock />
          </article>

          <article className="grid overflow-hidden rounded-[var(--radius-card)] bg-stage sm:grid-cols-2 lg:col-span-7">
            <div className="p-6 sm:p-8">
              <h3 className="text-2xl font-bold">No time to film? Use a studio creator</h3>
              <p className="mt-2 text-primary-dark">
                Write a script, pick an AI creator, and get a talking video. Or cut your own clips
                in the timeline editor, grid and slideshow templates.
              </p>
            </div>
            <div className="grid h-64 grid-cols-3 gap-1 sm:h-full">
              {["priya", "jordan", "leo"].map((name) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={name}
                  src={`/ai-personas/${name}.webp`}
                  alt=""
                  className="h-full min-h-0 w-full object-cover object-[50%_25%]"
                />
              ))}
            </div>
          </article>

          <article className="card grid items-center gap-8 p-6 sm:grid-cols-2 sm:p-8 lg:col-span-12">
            <div>
              <h3 className="text-2xl font-bold">Know what landed</h3>
              <p className="mt-2 max-w-md text-muted">
                Views, likes, comments and shares, synced from each platform into one view.
              </p>
            </div>
            <AnalyticsMock />
          </article>
        </div>

        <dl className="mt-16 grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {ALSO.map((item) => (
            <div key={item.title} className="border-t border-line pt-5">
              <dt className="font-display text-lg font-bold">{item.title}</dt>
              <dd className="mt-1 text-muted">{item.copy}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Founder note ─────────────────────────────────── */}
      <section className="bg-stage py-20">
        <figure className="mx-auto max-w-4xl px-6">
          <blockquote className="font-display text-2xl font-semibold leading-snug sm:text-3xl">
            We were spending an hour a day re-uploading the same clips app by app, resizing here,
            retyping captions there. So we built the tool we wanted: load your content once, and it
            gets where it&apos;s going.
          </blockquote>
          <figcaption className="mt-6 text-primary-dark">The Post Train team</figcaption>
        </figure>
      </section>

      {/* ── Platforms ────────────────────────────────────── */}
      <section id="platforms" className="mx-auto max-w-6xl px-6 py-24">
        <h2 className="text-3xl font-extrabold sm:text-4xl">Every feed you post to</h2>
        <div className="mt-8 flex flex-wrap gap-3">
          {PLATFORMS.map((p) => (
            <Link
              key={p.id}
              href={`/${p.slug}`}
              className="flex items-center gap-3 rounded-full border border-line bg-surface px-5 py-3 font-semibold transition-colors hover:border-primary hover:bg-raised"
            >
              <PlatformIcon id={p.id} size={20} /> {p.name}
            </Link>
          ))}
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────── */}
      <section id="pricing" className="border-t border-line py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Fair, flat pricing</h2>
          <p className="mt-2 text-muted">
            No per-channel fees. No contact-sales button. Unlimited posts on every paid plan.
          </p>
          <div className="mt-10">
            <PlanPicker mode="marketing" />
          </div>

          <AiCreditsPanel />
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────── */}
      <section id="faq" className="mx-auto grid max-w-6xl gap-10 px-6 pb-24 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-3xl font-extrabold sm:text-4xl">Questions, answered</h2>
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
              too. Included with every paid plan.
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

      {/* ── Final CTA ────────────────────────────────────── */}
      <section className="bg-primary py-20 text-primary-contrast">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-6 md:flex-row md:items-end">
          <h2 className="max-w-2xl text-4xl font-extrabold sm:text-5xl">
            Your next post could be on {PLATFORMS.length} platforms today.
          </h2>
          <Link href="/create-account" className="btn shrink-0 bg-primary-contrast !px-8 !py-3.5 text-base text-primary-dark hover:bg-page">
            Try it for free
          </Link>
        </div>
      </section>
    </>
  );
}

const AI_CREDIT_TIERS = (Object.keys(PLANS) as (keyof typeof PLANS)[]).map((key) => ({
  key,
  name: PLANS[key].name,
  // Real allowance, not a mirrored constant — studioAiMonthlyCredits is the
  // one function that decides this, so the marketing page can't drift from
  // what a subscriber actually gets.
  credits: studioAiMonthlyCredits({ plan: key, status: "active", cancel_at_period_end: 0 }),
}));
const MAX_TIER_CREDITS = Math.max(...AI_CREDIT_TIERS.map((t) => t.credits));
const BEST_VALUE_PACK = CREDIT_PACKS.reduce((best, pack) =>
  pack.credits / pack.price > best.credits / best.price ? pack : best
);

function AiCreditsPanel() {
  return (
    <div className="card mt-16 p-8 sm:p-10">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)]">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-muted">
            <Icon name="sparkles" size={15} strokeWidth={1.8} className="text-primary-deep" />
            AI UGC Video Studio
          </p>
          <h3 className="mt-2 text-2xl font-extrabold">Metered in credits, not surprises</h3>
          <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted">
            Turn a script and an AI creator into a talking video. Every paid plan includes a
            monthly credit allowance — 1 credit renders 5 seconds, so a short hook costs less
            than a full pitch.
          </p>

          <div className="mt-7 flex flex-col gap-3">
            {AI_CREDIT_TIERS.map((tier) => (
              <div key={tier.key} className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-page text-primary-deep">
                  <Icon name={PLAN_ICON[tier.key]} size={15} strokeWidth={1.8} />
                </span>
                <span className="w-16 shrink-0 text-sm font-bold">{tier.name}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-page">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${(tier.credits / MAX_TIER_CREDITS) * 100}%` }}
                  />
                </span>
                <span className="w-24 shrink-0 text-right text-sm font-bold tabular-nums text-ink">
                  {tier.credits}<span className="font-semibold text-muted">/mo</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden bg-line lg:block" aria-hidden />

        <div>
          <p className="text-sm font-bold">Need more this month? Top up any time.</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Top-ups never expire and are only spent once your monthly allowance runs out —
            bigger amounts cost less per credit.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2.5">
            {CREDIT_PACKS.map((pack) => {
              const isBestValue = pack.id === BEST_VALUE_PACK.id;
              return (
                <div
                  key={pack.id}
                  className={`relative rounded-lg border p-3 pt-4 text-center ${
                    isBestValue ? "border-ink/15 bg-page" : "border-line bg-page/60"
                  }`}
                >
                  {isBestValue && (
                    <span className="pill absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-ink text-page shadow-sm">
                      Best value
                    </span>
                  )}
                  <p className="text-lg font-black tabular-nums">{pack.credits}</p>
                  <p className="text-[11px] font-bold text-muted">credits</p>
                  <p className="mt-1.5 text-sm font-bold text-primary-deep">${pack.price}</p>
                  <p className="mt-0.5 text-[11px] text-muted">{describeCredits(pack.credits)}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-center text-xs text-muted">
            Or pay for exactly what you need — any custom amount from ${CREDIT_MIN_DOLLARS}.
          </p>
          <p className="mt-1.5 text-center text-[11px] text-muted">
            Top-ups are refundable within 48 hours of purchase, as long as those credits are
            still unused.
          </p>

          <Link href="/create-account" className="btn-primary mt-6 w-full justify-center">
            Start your free trial <Icon name="chevronRight" size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}

const BARS = [4, 6, 5, 8, 6, 10, 7, 9, 8, 12, 10, 14];

/** Illustrative, not customer data. */
function AnalyticsMock() {
  return (
    <div className="flex h-36 items-end gap-1.5" role="img" aria-label="Example chart of views rising over twelve weeks">
      {BARS.map((h, i) => (
        <span
          key={i}
          className={`flex-1 rounded-t ${i === BARS.length - 1 ? "bg-primary" : "bg-primary/30"}`}
          style={{ height: `${(h / 14) * 100}%` }}
        />
      ))}
    </div>
  );
}

function QueueMock() {
  return (
    <div className="mt-auto">
      {["11:00 AM", "4:00 PM"].map((t) => (
        <div key={t} className="flex flex-wrap items-center justify-between gap-2 border-t border-primary-contrast/20 py-3">
          <span className="font-display text-lg font-bold tabular-nums">{t}</span>
          <span className="flex gap-1">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
              <span
                key={i}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  i < 5 ? "bg-primary-contrast text-primary" : "border border-primary-contrast/40"
                }`}
              >
                {d}
              </span>
            ))}
          </span>
        </div>
      ))}
      <p className="border-t border-primary-contrast/20 pt-3 text-sm font-semibold">Next free slot: tomorrow 11:00 AM</p>
    </div>
  );
}

function CalendarMock() {
  return (
    <div className="mt-auto grid grid-cols-7 gap-1.5" aria-hidden>
      {Array.from({ length: 21 }, (_, i) => (
        <span
          key={i}
          className={`flex aspect-square items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
            i === 9
              ? "bg-primary text-primary-contrast"
              : [3, 8, 10, 15, 17].includes(i)
                ? "bg-primary-soft text-primary-dark"
                : "bg-page text-muted"
          }`}
        >
          {i + 1}
        </span>
      ))}
    </div>
  );
}
