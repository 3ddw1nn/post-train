import Link from "next/link";
import { requireOnboardedUser } from "@/lib/auth";
import { getSubscription } from "@/lib/billing";
import { entitled } from "@/lib/entitlements";
import { currentWorkspace } from "@/lib/workspaces";
import { postsInRange, type PostRow, relatedToPosts } from "@/lib/posts";
import { formatInTz, wallTimeToUtc } from "@/lib/tz";
import { Icon } from "@/components/icons";
import { PlatformIcon } from "@/components/platform-icon";
import { PostArt } from "@/components/post-art";
import { DemoCalendarGrid, PreviewBanner } from "@/components/dashboard-preview";
import { PlatformFilter } from "./platform-filter";
import { MonthPicker } from "./month-picker";
import { CalendarPendingOverlay } from "./calendar-pending-overlay";

export const metadata = { title: "Calendar" };

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PREVIEW_PAYWALL_HREF = "/dashboard/settings/plans";

function localDateKey(iso: string, tz: string): string {
  return formatInTz(iso, tz, { year: "numeric", month: "2-digit", day: "2-digit" });
}

function keyOf(d: Date, tz: string): string {
  return localDateKey(d.toISOString(), tz);
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; date?: string; platform?: string }>;
}) {
  const user = await requireOnboardedUser();
  const sub = await getSubscription(user.id);
  const hasAccess = user.is_staff || entitled(sub);
  const params = await searchParams;
  const view = params.view === "month" ? "month" : "week";
  const tz = user.timezone || "UTC";

  // Anchor calendar date (in the user's tz)
  let ay: number, am: number, ad: number;
  if (params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)) {
    [ay, am, ad] = params.date.split("-").map(Number);
  } else {
    [ay, am, ad] = reorderUS(keyOf(new Date(), tz));
  }

  // Build the visible day grid (local dates)
  let days: { y: number; m: number; d: number }[] = [];
  let label: string;
  if (view === "month") {
    const first = new Date(Date.UTC(ay, am - 1, 1, 12));
    const firstDow = first.getUTCDay(); // Sunday-first
    const start = new Date(first.getTime() - firstDow * 86400_000);
    for (let i = 0; i < 42; i++) {
      const d = new Date(start.getTime() + i * 86400_000);
      days.push({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() });
    }
    label = first.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  } else {
    const cur = new Date(Date.UTC(ay, am - 1, ad, 12));
    const start = new Date(cur.getTime() - cur.getUTCDay() * 86400_000);
    for (let i = 0; i < 7; i++) {
      const d = new Date(start.getTime() + i * 86400_000);
      days.push({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() });
    }
    const end = days[6];
    label = `${monthName(days[0].m)} ${days[0].d} – ${monthName(end.m)} ${end.d}`;
  }

  // Query posts across the visible range (converted from local wall time to UTC)
  const rangeStart = wallTimeToUtc(tz, days[0].y, days[0].m, days[0].d, 0, 0).toISOString();
  const last = days[days.length - 1];
  const rangeEnd = new Date(
    wallTimeToUtc(tz, last.y, last.m, last.d, 0, 0).getTime() + 86400_000
  ).toISOString();
  const ws = hasAccess ? await currentWorkspace(user) : null;
  const posts = ws ? await postsInRange(ws.id, rangeStart, rangeEnd, params.platform || undefined) : [];
  const { links: mediaLinks, media: mediaRows, destinations: destRows, accounts } = await relatedToPosts(
    posts.map((p) => p.id)
  );

  const byDay = new Map<string, PostRow[]>();
  for (const p of posts) {
    const when = p.scheduled_at ?? p.posted_at;
    if (!when) continue;
    const key = localDateKey(when, tz);
    byDay.set(key, [...(byDay.get(key) ?? []), p]);
  }
  const todayKey = keyOf(new Date(), tz);
  const todayYmd = keyToYmd(todayKey);

  // Prev/next navigation anchors
  const nav = (delta: number) => {
    if (view === "month") {
      const d = new Date(Date.UTC(ay, am - 1 + delta, 1, 12));
      return `/dashboard/posts/calendar?view=month&date=${fmtDate(d)}${platformQ(params.platform)}`;
    }
    const d = new Date(Date.UTC(ay, am - 1, ad + delta * 7, 12));
    return `/dashboard/posts/calendar?view=week&date=${fmtDate(d)}${platformQ(params.platform)}`;
  };
  const currentPeriodHref = `/dashboard/posts/calendar?view=${view}&date=${todayYmd}${platformQ(params.platform)}`;

  return (
    <div className="fade-up lg:relative lg:left-1/2 lg:w-[calc(100vw-var(--pt-sidebar-width,232px)-4rem)] lg:max-w-[1500px] lg:-translate-x-1/2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <h1 className="mr-4 text-3xl font-bold max-sm:w-full">Calendar</h1>
          <Link
            href={hasAccess ? nav(-1) : PREVIEW_PAYWALL_HREF}
            className="btn-subtle !px-2 !py-1.5"
            aria-label={view === "week" ? "Previous week" : "Previous month"}
          >
            <Icon name="chevronLeft" size={16} />
          </Link>
          <MonthPicker
            label={label}
            year={ay}
            month={am}
            day={ad}
            view={view}
            platform={params.platform}
            previewLocked={!hasAccess}
          />
          <Link
            href={hasAccess ? nav(1) : PREVIEW_PAYWALL_HREF}
            className="btn-subtle !px-2 !py-1.5"
            aria-label={view === "week" ? "Next week" : "Next month"}
          >
            <Icon name="chevronRight" size={16} />
          </Link>
          <Link
            href={hasAccess ? currentPeriodHref : PREVIEW_PAYWALL_HREF}
            className="btn-subtle whitespace-nowrap !px-3 !py-1.5 text-sm"
          >
            {view === "week" ? "This week" : "This month"}
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <PlatformFilter value={params.platform ?? ""} previewLocked={!hasAccess} />
          <div className="inline-flex rounded-full border border-line bg-surface p-0.5">
            {(["month", "week"] as const).map((v) => (
              <Link
                key={v}
                href={
                  hasAccess
                    ? `/dashboard/posts/calendar?view=${v}&date=${params.date ?? fmtDate(new Date())}${platformQ(params.platform)}`
                    : PREVIEW_PAYWALL_HREF
                }
                className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${
                  view === v ? "bg-ink text-page" : "text-muted hover:text-ink"
                }`}
              >
                {v}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {!hasAccess && <PreviewBanner feature="calendar" />}

      <div className="card relative mt-5 overflow-hidden">
        <CalendarPendingOverlay view={view} />
        <div className={`grid-cols-7 border-b border-line bg-page/50 ${view === "month" ? "grid" : "hidden sm:grid"}`}>
          {DAY_LABELS.map((d) => (
            <div key={d} className="px-2 py-2 text-center text-xs font-bold text-muted">
              {d}
            </div>
          ))}
        </div>
        <div className={`grid ${view === "month" ? "grid-cols-7" : "sm:min-h-[60vh] sm:grid-cols-7"}`}>
          {!hasAccess ? (
            <DemoCalendarGrid days={days} activeMonth={am} view={view} todayYmd={todayYmd} />
          ) : days.map((day, i) => {
            const key = `${String(day.m).padStart(2, "0")}/${String(day.d).padStart(2, "0")}/${day.y}`;
            const dayPosts = byDay.get(key) ?? [];
            const isToday = key === todayKey;
            const muted = view === "month" && day.m !== am;
            const dateStr = `${day.y}-${String(day.m).padStart(2, "0")}-${String(day.d).padStart(2, "0")}`;
            const isPastDay = dateStr < todayYmd;
            return (
              <div
                key={i}
                className={`group relative border-b border-r border-line p-1.5 ${
                  view === "month" ? "min-h-[128px]" : "sm:min-h-[60vh]"
                } ${
                  isToday
                    ? "bg-primary-soft/50"
                    : isPastDay
                      ? "bg-page/70"
                      : muted
                        ? "bg-page/40"
                        : "bg-surface"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        isToday
                          ? "bg-primary text-primary-contrast"
                          : muted || isPastDay
                            ? "text-muted/60"
                            : ""
                      }`}
                    >
                      {day.d}
                    </span>
                    {view === "week" && <span className="text-xs font-bold text-muted sm:hidden">{DAY_LABELS[i]}</span>}
                    {isToday && (
                      <span className="hidden rounded-full border border-primary/25 bg-surface/70 sm:inline px-2 py-0.5 text-[10px] font-bold text-primary-deep">
                        Today
                      </span>
                    )}
                  </span>
                  <span className="hidden items-center gap-1 group-hover:flex">
                    {!isPastDay && (
                      <Link
                        href={`/dashboard/create?date=${dateStr}`}
                        aria-label={`Create post on ${dateStr}`}
                        // inline-flex + nowrap: as a plain inline box the icon
                        // wrapped onto its own line in these narrow cells and
                        // the pill grew into a lozenge.
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-primary px-2 py-1 text-[11px] font-bold leading-none text-primary-contrast shadow-sm transition-colors hover:bg-primary-hover"
                      >
                        <Icon name="plus" size={11} strokeWidth={3} />
                        <span className={view === "month" ? "sr-only sm:not-sr-only" : ""}>Create</span>
                      </Link>
                    )}
                  </span>
                </div>
                <div className={`mt-1.5 grid gap-1.5 ${view === "week" ? "grid-cols-2 sm:grid-cols-1" : ""}`}>
                  {dayPosts.slice(0, view === "month" ? 3 : 20).map((p, n) => {
                    const firstLink = mediaLinks
                      .filter((m) => m.post_id === p.id)
                      .sort((a, b) => a.sort_order - b.sort_order)[0];
                    const thumb = firstLink ? mediaRows.find((m) => m.id === firstLink.media_id) : undefined;
                    const dests = destRows
                      .filter((d) => d.post_id === p.id)
                      .flatMap((d) => accounts.find((a) => a.id === d.social_account_id) ?? []);
                    const time = formatInTz(p.scheduled_at ?? p.posted_at!, tz, {
                      hour: user.pref_24h_time ? "2-digit" : "numeric",
                      minute: "2-digit",
                      hour12: !user.pref_24h_time,
                    });
                    const status = p.status === "posted" ? "check" : p.status === "failed" ? "warningTriangle" : null;
                    if (view === "month")
                      return (
                        <Link
                          key={p.id}
                          href={`/dashboard/create/${p.id}`}
                          title={p.caption}
                          className="flex items-center gap-1.5 overflow-hidden rounded-lg border border-line bg-surface p-1 text-[11px] transition-colors hover:border-ink/40 max-sm:flex-col"
                        >
                          <span className="h-9 w-7 shrink-0 overflow-hidden rounded-md">
                            <PostArt thumb={thumb} caption="" tone={n} small />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block whitespace-nowrap font-bold tabular-nums max-sm:text-[9px]">{time}</span>
                            <span className="hidden truncate text-muted sm:block">{p.caption || "No caption"}</span>
                          </span>
                        </Link>
                      );
                    return (
                      <Link
                        key={p.id}
                        href={`/dashboard/create/${p.id}`}
                        className="overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-ink/40"
                      >
                        <span className="flex items-center gap-1 px-2.5 py-2 text-xs font-bold tabular-nums">
                          {time}
                          {status && (
                            <span className={`ml-auto ${p.status === "failed" ? "text-danger" : "text-muted"}`} title={p.status}>
                              <Icon name={status} size={14} />
                              <span className="sr-only">{p.status}</span>
                            </span>
                          )}
                        </span>
                        <span className="block aspect-[4/5] overflow-hidden">
                          <PostArt thumb={thumb} caption={p.caption} tone={n + i} />
                        </span>
                        <span className="block p-2.5">
                          {thumb && <span className="line-clamp-2 text-xs leading-snug">{p.caption || "No caption yet"}</span>}
                          <span className={`flex flex-wrap items-center gap-1.5 ${thumb ? "mt-2" : ""}`}>
                            {[...new Set(dests.map((d) => d.platform))].map((id) => (
                              <PlatformIcon key={id} id={id} size={14} />
                            ))}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                  {view === "month" && dayPosts.length > 3 && (
                    <p className="text-center text-[10px] font-semibold text-muted">+{dayPosts.length - 3} more</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function fmtDate(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}
function platformQ(p?: string): string {
  return p ? `&platform=${p}` : "";
}
function monthName(m: number): string {
  return new Date(Date.UTC(2026, m - 1, 1)).toLocaleDateString("en-US", {
    month: "short",
    timeZone: "UTC",
  });
}
function reorderUS(us: string): [number, number, number] {
  // "MM/DD/YYYY" → [y, m, d]
  const [m, d, y] = us.split("/").map(Number);
  return [y, m, d];
}
function keyToYmd(us: string): string {
  const [y, m, d] = reorderUS(us);
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
