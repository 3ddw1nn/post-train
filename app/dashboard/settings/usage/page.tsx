import Link from "next/link";
import { requireOnboardedUser } from "@/lib/auth";
import { getSubscription } from "@/lib/billing";
import { currentWorkspace } from "@/lib/workspaces";
import { countAccounts } from "@/lib/accounts";
import { getWorkspaceStorageStatus } from "@/lib/media";
import {
  entitled,
  isBetaTester,
  apiAccess,
  apiRateLimit,
  maxAccounts,
  studioAiMonthlyCredits,
  monthStartIso,
} from "@/lib/entitlements";
import { formatBytes } from "@/lib/format";
import { convexQuery } from "@/lib/db";
import { api } from "@/convex/_generated/api";

export const metadata = { title: "Usage" };

function Gauge({
  title,
  value,
  of,
  pct,
  full = false,
  children,
}: {
  title: string;
  value: string;
  of: string;
  /** Leave out when there's no limit to measure against. */
  pct?: number;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="card flex flex-col p-6">
      <h2 className="font-semibold text-muted">{title}</h2>
      <p className="mt-3 text-4xl font-bold tracking-tight">{value}</p>
      <p className={`mt-1 text-sm ${full ? "font-semibold text-danger" : "text-muted"}`}>{of}</p>
      {pct !== undefined && (
        <div
          className="mt-5 h-2.5 overflow-hidden rounded-full bg-raised"
          role="progressbar"
          aria-label={`${title} used`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(Math.min(100, pct))}
        >
          <div className={`h-full rounded-full ${full ? "bg-danger" : "bg-ink"}`} style={{ width: `${Math.min(100, pct)}%` }} />
        </div>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-3 pt-5 text-sm text-muted">{children}</div>
    </section>
  );
}

export default async function UsagePage() {
  const user = await requireOnboardedUser();
  const sub = await getSubscription(user.id);
  const live = entitled(sub);
  const ws = await currentWorkspace(user);

  const [storage, accountsUsed] = await Promise.all([
    getWorkspaceStorageStatus(ws.id),
    countAccounts(ws.id),
  ]);
  const accountCap = maxAccounts(sub);

  // Account-scoped, matching how the allowance is enforced: one pool shared
  // across every workspace this user owns — same as the Billing page.
  const aiAllowance = studioAiMonthlyCredits(sub);
  const credits = live
    ? await convexQuery<{ allowance_used: number; purchased: number }>(api.credits.balanceForOwner, {
        owner_id: user.id,
        allowance: aiAllowance,
        since: monthStartIso(),
      })
    : { allowance_used: 0, purchased: 0 };

  const creditsLeft = Math.max(0, aiAllowance - credits.allowance_used) + credits.purchased;
  const capped = Number.isFinite(accountCap);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Gauge
        title="AI video credits"
        value={live ? creditsLeft.toLocaleString() : "0"}
        of={
          live
            ? `left. ${credits.allowance_used} of ${aiAllowance} used this month${credits.purchased ? `, plus ${credits.purchased} bought` : ""}`
            : "Needs a paid plan"
        }
        pct={live && aiAllowance > 0 ? (credits.allowance_used / aiAllowance) * 100 : undefined}
        full={live && creditsLeft === 0}
      >
        <span className="w-full">One credit makes 5 seconds of AI video.</span>
        {!live ? (
          <Link href="/dashboard/settings/plans" className="btn-subtle">See plans</Link>
        ) : (
          !isBetaTester(sub) && <Link href="/dashboard/settings/billing" className="btn-subtle">Buy more</Link>
        )}
      </Gauge>

      <Gauge
        title="Storage"
        value={formatBytes(storage.usedBytes)}
        of={storage.isFull ? `Full. The limit is ${formatBytes(storage.limitBytes)}` : `of ${formatBytes(storage.limitBytes)} used`}
        pct={(storage.usedBytes / storage.limitBytes) * 100}
        full={storage.isFull}
      >
        <Link href="/dashboard/library" className="btn-subtle">Manage files</Link>
      </Gauge>

      <Gauge
        title="Channels"
        value={String(accountsUsed)}
        of={capped ? `of ${accountCap} connected` : "connected, no limit"}
        pct={capped ? (accountsUsed / accountCap) * 100 : undefined}
      >
        <Link href="/dashboard/connections" className="btn-subtle">Manage channels</Link>
      </Gauge>

      <Gauge
        title="API"
        value={apiAccess(sub) ? apiRateLimit(sub).toLocaleString() : "Off"}
        of={apiAccess(sub) ? "requests a minute" : "Included with every paid plan"}
      >
        <Link href="/dashboard/api-keys" className="btn-subtle">Manage keys</Link>
      </Gauge>
    </div>
  );
}
