import { requireStaffUser } from "@/lib/auth";
import { listRecords } from "@/lib/db";
import { isBetaTester } from "@/lib/entitlements";
import { PLANS, type PaidPlan } from "@/lib/billing-data";
import { Pill } from "@/components/ui";
import { UserAvatar } from "@/components/avatar-menu";
import { FilterPills, StaffHeader, StatRow } from "@/components/staff-ui";

export const metadata = { title: "Admin: Billing" };

type UserRow = { id: string; email: string; display_name: string };
type SubscriptionRow = {
  id: string;
  user_id: string;
  plan: string;
  interval: string;
  status: "trialing" | "active" | "past_due" | "canceled" | "paused";
  cancel_at_period_end: number;
  current_period_end: string | null;
};

const STATUS_TONE: Record<string, "success" | "neutral" | "warning" | "locked" | "info"> = {
  trialing: "info",
  active: "success",
  past_due: "warning",
  canceled: "locked",
  paused: "neutral",
};

export default async function StaffBillingPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  await requireStaffUser();
  const { q, status } = await searchParams;
  const [subs, users] = await Promise.all([
    listRecords<SubscriptionRow>("subscriptions"),
    listRecords<UserRow>("users"),
  ]);
  const userById = new Map(users.map((u) => [u.id, u]));
  const query = (q ?? "").trim().toLowerCase();

  // ponytail: naive full-table scan/filter — fine at this subscription count; upgrade to a
  // Convex search index (or paginate) once it grows past a few hundred.
  const paid = subs.filter((s) => !isBetaTester(s));
  const count = (st: string) => paid.filter((s) => s.status === st).length;
  const monthly = paid
    .filter((s) => s.status === "active" && s.plan in PLANS)
    .reduce((sum, s) => {
      const plan = PLANS[s.plan as PaidPlan];
      return sum + (s.interval === "year" ? plan.yearly / 12 : plan.monthly);
    }, 0);
  const results = paid
    .filter((s) => !status || s.status === status)
    .filter((s) => {
      if (!query) return true;
      const u = userById.get(s.user_id);
      return u ? u.email.toLowerCase().includes(query) || (u.display_name ?? "").toLowerCase().includes(query) : false;
    })
    .sort((a, b) => (a.status === b.status ? 0 : a.status === "active" ? -1 : 1));

  const qs = (extra: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    Object.entries(extra).forEach(([k, v]) => (v ? params.set(k, v) : params.delete(k)));
    return `?${params.toString()}`;
  };

  return (
    <div className="fade-up">
      <StaffHeader title="Billing" desc="Paid plans only. Beta testers are free and aren't counted." search={{ q, placeholder: "Name or email", keep: { status } }} />
      <StatRow
        stats={[
          { label: "Monthly income", value: `$${Math.round(monthly).toLocaleString()}`, note: "Yearly plans split by month" },
          { label: "Paying", value: count("active") },
          { label: "On a trial", value: count("trialing") },
          { label: "Free testers", value: subs.length - paid.length },
        ]}
      />
      <FilterPills
        items={[
          { label: "All", href: qs({ status: undefined }), active: !status, count: paid.length },
          ...Object.keys(STATUS_TONE).map((s) => ({ label: s.replace("_", " "), href: qs({ status: s }), active: status === s, count: count(s) })),
        ]}
      />

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-muted">
            <tr>
              <th className="px-5 py-3 font-semibold">User</th>
              <th className="px-5 py-3 font-semibold">Plan</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold">Renews or ends</th>
            </tr>
          </thead>
          <tbody>
            {results.map((s) => {
              const u = userById.get(s.user_id);
              return (
                <tr key={s.id} className="border-t border-line">
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-3 font-semibold">
                      <UserAvatar name={u?.display_name || u?.email || "?"} size={32} />
                      {u ? u.display_name || u.email : s.user_id}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className="capitalize">{s.plan}</span>, {s.interval === "year" ? "yearly" : "monthly"}
                  </td>
                  <td className="px-5 py-3">
                    <Pill tone={STATUS_TONE[s.status] ?? "neutral"}><span className="capitalize">{s.status.replace("_", " ")}</span></Pill>
                    {!!s.cancel_at_period_end && <span className="ml-1.5 text-xs text-muted">(cancels)</span>}
                  </td>
                  <td className="px-5 py-3">
                    {s.current_period_end ? new Date(s.current_period_end).toLocaleDateString() : "—"}
                  </td>
                </tr>
              );
            })}
            {results.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-muted">
                  {paid.length === 0 ? "Nobody is paying yet. Everyone is on the free beta." : "Nothing matches that."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
