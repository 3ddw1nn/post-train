import { requireOnboardedUser } from "@/lib/auth";
import { accountsForWorkspace } from "@/lib/accounts";
import { listPosts, postsInRange, relatedToPosts, type PostRow } from "@/lib/posts";
import { currentWorkspace } from "@/lib/workspaces";
import { datePartsInTz, formatInTz, wallTimeToUtc } from "@/lib/tz";
import { HomeView } from "@/components/home-view";

export const metadata = { title: "Home" };

const DAY = 86400_000;

export default async function DashboardHomePage() {
  const user = await requireOnboardedUser();
  const ws = await currentWorkspace(user);
  const tz = user.timezone || "UTC";
  const now = new Date();
  const today = datePartsInTz(tz, now);
  const ymd = (d: Date) => d.toISOString().slice(0, 10);
  // Calendar dates as UTC noon, so adding days never crosses a DST edge.
  const monday = new Date(Date.UTC(today.y, today.m - 1, today.d - today.dowMon0, 12));
  const weekStart = wallTimeToUtc(tz, monday.getUTCFullYear(), monday.getUTCMonth() + 1, monday.getUTCDate(), 0, 0);

  const [accounts, posts, draftRows] = await Promise.all([
    accountsForWorkspace(ws.id),
    postsInRange(ws.id, weekStart.toISOString(), new Date(now.getTime() + 30 * DAY).toISOString()),
    listPosts([ws.id], { status: "draft", limit: 4 }),
  ]);

  const localDate = (p: PostRow) => {
    const { y, m, d } = datePartsInTz(tz, new Date((p.scheduled_at ?? p.posted_at)!));
    return ymd(new Date(Date.UTC(y, m - 1, d, 12)));
  };
  const nextPosts = posts
    .filter((p) => p.status === "scheduled" && p.scheduled_at && new Date(p.scheduled_at) > now)
    .slice(0, 5);
  const related = await relatedToPosts(nextPosts.map((p) => p.id));

  const todayStr = ymd(new Date(Date.UTC(today.y, today.m - 1, today.d, 12)));
  const tomorrowStr = ymd(new Date(Date.UTC(today.y, today.m - 1, today.d + 1, 12)));
  const hour = Number(formatInTz(now, tz, { hour: "2-digit", hourCycle: "h23" }));

  return (
    <HomeView
      greeting={hour < 5 ? "Up late" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}
      name={(user.display_name || user.email.split("@")[0]).split(" ")[0]}
      accounts={accounts}
      upcoming={nextPosts.map((p) => {
        const date = localDate(p);
        const accountIds = new Set(related.destinations.filter((d) => d.post_id === p.id).map((d) => d.social_account_id));
        const link = related.links.filter((l) => l.post_id === p.id).sort((a, b) => a.sort_order - b.sort_order)[0];
        return {
          id: p.id,
          caption: p.caption,
          type: p.type,
          day:
            date === todayStr
              ? "Today"
              : date === tomorrowStr
                ? "Tomorrow"
                : formatInTz(p.scheduled_at!, tz, { weekday: "short", month: "short", day: "numeric" }),
          time: formatInTz(p.scheduled_at!, tz, {
            hour: user.pref_24h_time ? "2-digit" : "numeric",
            minute: "2-digit",
            hour12: !user.pref_24h_time,
          }),
          accounts: accounts.filter((a) => accountIds.has(a.id)),
          thumb: (link && related.media.find((m) => m.id === link.media_id)) ?? null,
        };
      })}
      drafts={draftRows.data.map((p) => ({ id: p.id, caption: p.caption, type: p.type }))}
      week={Array.from({ length: 7 }, (_, i) => {
        const d = new Date(monday.getTime() + i * DAY);
        const date = ymd(d);
        return {
          label: d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
          date,
          day: d.getUTCDate(),
          posts: posts.filter((p) => p.status !== "failed" && localDate(p) === date).length,
          isToday: date === todayStr,
        };
      })}
      postedThisWeek={posts.filter((p) => p.status === "posted").length}
      weeklyGoal={user.weekly_posting_goal}
    />
  );
}
