import { requireStaffUser } from "@/lib/auth";
import { listRecords } from "@/lib/db";
import { isBetaTester } from "@/lib/entitlements";
import { StaffHeader, StatRow } from "@/components/staff-ui";
import { LineChart } from "@/components/charts";
import { PlanMixBars } from "@/components/staff-charts";

export const metadata = { title: "Admin: Analytics" };

type UserRow = { id: string; created_at: string };
type WorkspaceRow = { id: string; created_at: string };
type PostRow = { id: string; status: string; is_draft: number; posted_at: string | null; created_at: string };
type SubscriptionRow = { id: string; user_id: string; plan: string; status: string };

const DAY_MS = 24 * 60 * 60 * 1000;
const TREND_DAYS = 30;

function daysAgo(n: number) {
  return new Date(Date.now() - n * DAY_MS);
}

// ponytail: naive full-table scan/bucket — fine at this volume, matches the
// scan-and-filter pattern already used by the other staff pages.
function bucketByDay(dates: (string | null)[], days: number): { date: string; count: number }[] {
  const start = daysAgo(days - 1);
  start.setHours(0, 0, 0, 0);
  const buckets = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    buckets.set(new Date(start.getTime() + i * DAY_MS).toISOString().slice(0, 10), 0);
  }
  for (const iso of dates) {
    const key = iso?.slice(0, 10);
    if (key && buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  return [...buckets.entries()].map(([date, count]) => ({ date, count }));
}

function Trend({ label, data }: { label: string; data: { date: string; count: number }[] }) {
  return (
    <div className="mt-3">
      <LineChart
        series={[{ id: label, label, color: "var(--color-ink)", points: data.map((d) => d.count) }]}
        labels={data.map((d) => new Date(`${d.date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }))}
        height={200}
      />
    </div>
  );
}

export default async function StaffAnalyticsPage() {
  await requireStaffUser();
  const [users, workspaces, posts, subscriptions] = await Promise.all([
    listRecords<UserRow>("users"),
    listRecords<WorkspaceRow>("workspaces"),
    listRecords<PostRow>("posts"),
    listRecords<SubscriptionRow>("subscriptions"),
  ]);

  const publishedPosts = posts.filter((p) => p.status === "posted" && p.is_draft === 0);
  const activeSubs = subscriptions.filter((s) => (s.status === "active" || s.status === "trialing") && !isBetaTester(s));
  const payingUserIds = new Set(activeSubs.map((s) => s.user_id));

  const since30 = daysAgo(TREND_DAYS).toISOString();
  const newUsers30d = users.filter((u) => u.created_at >= since30).length;
  const newWorkspaces30d = workspaces.filter((w) => w.created_at >= since30).length;
  const posts30d = publishedPosts.filter((p) => (p.posted_at ?? p.created_at) >= since30).length;

  const signupTrend = bucketByDay(users.map((u) => u.created_at), TREND_DAYS);
  const postTrend = bucketByDay(publishedPosts.map((p) => p.posted_at ?? p.created_at), TREND_DAYS);

  const planCounts = new Map<string, number>();
  for (const s of activeSubs) planCounts.set(s.plan, (planCounts.get(s.plan) ?? 0) + 1);
  planCounts.set("beta", subscriptions.filter(isBetaTester).length);
  planCounts.set("free", users.length - payingUserIds.size - planCounts.get("beta")!);

  return (
    <div className="fade-up">
      <StaffHeader title="Analytics" desc={`How Post Train is doing. Charts cover the last ${TREND_DAYS} days.`} />
      <StatRow
        stats={[
          { label: "Users", value: users.length, note: `${newUsers30d} new` },
          { label: "Workspaces", value: workspaces.length, note: `${newWorkspaces30d} new` },
          { label: "Posts published", value: publishedPosts.length, note: `${posts30d} in the last ${TREND_DAYS} days` },
          {
            label: "Paying",
            value: activeSubs.filter((s) => s.status === "active").length,
            note: `${activeSubs.filter((s) => s.status === "trialing").length} on a trial, ${planCounts.get("beta")} free testers`,
          },
        ]}
      />

      <div className="mt-10 grid gap-x-8 gap-y-10 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-bold">New users a day</h2>
          <Trend label="New users" data={signupTrend} />
        </section>
        <section>
          <h2 className="text-lg font-bold">Posts published a day</h2>
          <Trend label="Posts" data={postTrend} />
        </section>
      </div>

      <section className="mt-10 max-w-2xl">
        <h2 className="text-lg font-bold">Who is on what</h2>
        <PlanMixBars counts={planCounts} total={users.length} />
      </section>
    </div>
  );
}
