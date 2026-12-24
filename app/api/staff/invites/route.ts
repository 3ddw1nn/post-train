import { findUserByEmail, requireStaffUser } from "@/lib/auth";
import { now, patchRecords } from "@/lib/db";
import { inviteEmail } from "@/lib/email-templates";
import { queueEmailToAddress } from "@/lib/emails";
import { inviteLink, openInvite } from "@/lib/invites";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PER_REQUEST = 50;

/** Invite one or more emails. Also resends: an open invite keeps the same link. */
export async function POST(req: Request) {
  await requireStaffUser();
  const body = await req.json().catch(() => null);
  const emails = [
    ...new Set(String(body?.emails ?? "").toLowerCase().split(/[\s,;]+/).filter(Boolean)),
  ];
  const invalid = emails.filter((e) => !EMAIL_PATTERN.test(e));
  if (!emails.length || invalid.length) {
    const message = invalid.length ? `Not a valid email: ${invalid.join(", ")}` : "Enter at least one email.";
    return Response.json({ error: { message } }, { status: 400 });
  }
  if (emails.length > MAX_PER_REQUEST) {
    return Response.json({ error: { message: `Invite up to ${MAX_PER_REQUEST} people at a time.` } }, { status: 400 });
  }

  const result = { emailed: [] as string[], notEmailed: [] as string[], alreadyJoined: [] as string[] };
  for (const email of emails) {
    if (await findUserByEmail(email)) {
      result.alreadyJoined.push(email);
      continue;
    }
    const link = inviteLink(await openInvite(email), new URL(req.url).origin);
    const { subject, body: content } = inviteEmail(link);
    const sent = await queueEmailToAddress(email, "beta_invite", subject, content);
    (sent ? result.emailed : result.notEmailed).push(email);
  }
  return Response.json(result);
}

/** Turn an open invite off. Its link stops working. */
export async function DELETE(req: Request) {
  await requireStaffUser();
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "").toLowerCase();
  await patchRecords("leads", { email, status: "invited" }, { status: "lost", updated_at: now() });
  return Response.json({ ok: true });
}
