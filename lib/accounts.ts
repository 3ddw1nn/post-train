import { convexQuery } from "./db";
import { api } from "@/convex/_generated/api";
import { loginEndDate, loginExpiry } from "@/convex/loginExpiry";
import type { SocialAccountRow } from "./posts";

/** Connected (non-removed) accounts for a workspace. */
export async function accountsForWorkspace(workspaceId: string): Promise<SocialAccountRow[]> {
  const accounts = await convexQuery<SocialAccountRow[]>(api.accounts.listForWorkspace, {
    workspace_id: workspaceId,
  });
  // The scheduled check (convex/accounts.ts) runs every few hours; don't show a
  // dead login as connected in between.
  return accounts.map((a) => {
    const { state, endsAt } = loginExpiry(a, Date.now());
    if (a.status !== "active" || !endsAt || state === "ok") return a;
    return state === "expired" ? { ...a, status: "needs_reauth" } : { ...a, login_ends: loginEndDate(endsAt) };
  });
}

export async function countAccounts(workspaceId: string): Promise<number> {
  return (await accountsForWorkspace(workspaceId)).length;
}
