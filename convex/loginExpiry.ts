// When a connected account's login runs out, as a pure function so it can be
// checked without a database — see `npm run check:notifications`.
//
// Only covers logins that die unless the person signs in again. Platforms whose
// logins we renew ourselves (X, YouTube, Pinterest, Tumblr, TikTok) or that don't
// expire (Bluesky, Mastodon, a Facebook Page) have no end date here; a failed
// publish marks those.
const DAY = 86_400_000;
const WARN_DAYS = 7;
// Accounts connected before `login_expires_at` was saved: both give 60 days.
const DEFAULT_DAYS: Record<string, number> = { linkedin: 60, threads: 60 };

export type LoginInfo = { platform: string; connected_at: string; login_expires_at?: number | null };

export function loginExpiry(account: LoginInfo, now: number): { state: "ok" | "soon" | "expired"; endsAt: number | null } {
  const days = DEFAULT_DAYS[account.platform];
  const endsAt = account.login_expires_at ?? (days ? Date.parse(account.connected_at) + days * DAY : null);
  if (!endsAt) return { state: "ok", endsAt: null };
  return { state: endsAt <= now ? "expired" : endsAt - now <= WARN_DAYS * DAY ? "soon" : "ok", endsAt };
}

/** Fixed locale and timezone, so the message is identical on every check and never re-notifies. */
export const loginEndDate = (endsAt: number) =>
  new Date(endsAt).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
