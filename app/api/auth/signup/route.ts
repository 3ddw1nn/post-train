import { findUserByEmail, setSessionCookie } from "@/lib/auth";
import { findInvite, joinWithInvite } from "@/lib/invites";
import { isValidTimezone } from "@/lib/tz";

const fail = (status: number, message: string) => Response.json({ error: { message } }, { status });

// Closed beta: the email comes from the invite, never from the request.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const password = String(body?.password ?? "");
  const invite = await findInvite(String(body?.invite ?? ""));
  if (!invite) return fail(403, "This invite link has already been used or was turned off.");
  if (password.length < 8) return fail(400, "Password must be at least 8 characters.");
  if (await findUserByEmail(invite.email)) return fail(409, "You already have an account. Log in instead.");

  const user = await joinWithInvite({
    email: invite.email,
    password,
    timezone: typeof body?.timezone === "string" && isValidTimezone(body.timezone) ? body.timezone : "UTC",
  });
  if (!user) return fail(403, "This invite link has already been used or was turned off.");
  await setSessionCookie(user.id, user.session_epoch);
  return Response.json({ ok: true, redirect: "/onboarding/start" });
}
