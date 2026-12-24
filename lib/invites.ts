// Closed beta: only invited emails can create an account. An invite is a `leads`
// row with status "invited"; the row turns "converted" once the person joins.
import { timingSafeEqual } from "node:crypto";
import { createUser, sign, type User } from "./auth";
import { api } from "@/convex/_generated/api";
import { convexMutation, findRecord, insertRecord, now, patchRecord, patchRecords, uid } from "./db";
import { BETA_SUB_PREFIX } from "./entitlements";

export type Invite = { id: string; email: string; status: string; source: string | null; updated_at: string };

const signature = (id: string) => sign(`invite:${id}`);

export const inviteToken = (id: string) => `${id}.${signature(id)}`;

export const inviteLink = (id: string, origin: string) =>
  `${process.env.NEXT_PUBLIC_APP_URL || origin}/create-account?invite=${inviteToken(id)}`;

/** The open invite behind a link, or null if the link is forged, used or turned off. */
export async function findInvite(token: string): Promise<Invite | null> {
  const [id, mac = ""] = token.split(".");
  const expected = Buffer.from(signature(id));
  const given = Buffer.from(mac);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return await findRecord<Invite>("leads", { id, status: "invited" });
}

/** Marks an email as invited. Reuses its existing row, so old waitlist sign-ups can be let in. */
export async function openInvite(email: string): Promise<string> {
  const timestamp = now();
  const existing = await findRecord<Invite>("leads", { email });
  if (existing) {
    await patchRecord("leads", existing.id, { status: "invited", updated_at: timestamp });
    return existing.id;
  }
  const id = uid();
  await insertRecord("leads", {
    id,
    name: "",
    email,
    phone: null,
    company: null,
    message: null,
    status: "invited",
    source: "invite",
    page_path: null,
    referrer: null,
    session_key: null,
    notes: null,
    created_at: timestamp,
    updated_at: timestamp,
  });
  return id;
}

/** Creates the account for an invited email, with everything free. Null if there is no open invite. */
export async function joinWithInvite(account: Parameters<typeof createUser>[0]): Promise<User | null> {
  const email = account.email.toLowerCase().trim();
  // Claiming the invite is one database write, so a double click can't make two accounts.
  const claimed = await patchRecords("leads", { email, status: "invited" }, { status: "converted", updated_at: now() });
  if (!claimed) return null;
  try {
    const id = uid();
    // Plan first: a leftover plan is harmless, a tester who gets asked to pay is not.
    await convexMutation(api.billing.upsertSubscription, {
      id: `${BETA_SUB_PREFIX}${id}`,
      user_id: id,
      plan: "pro",
      interval: "month",
      status: "active",
      cancel_at_period_end: 0,
      trial_ends_at: null,
      current_period_end: null,
      api_addon: 1,
      api_addon_interval: "month",
      stripe_customer_id: null,
      stripe_subscription_id: null,
    });
    return await createUser({ ...account, id });
  } catch (e) {
    await patchRecords("leads", { email, status: "converted" }, { status: "invited" });
    throw e;
  }
}
