import { headers } from "next/headers";
import { requireStaffUser } from "@/lib/auth";
import { listRecords } from "@/lib/db";
import { inviteLink, type Invite } from "@/lib/invites";
import { StaffHeader } from "@/components/staff-ui";
import { InviteForm, InviteRow } from "./invite-widgets";

export const metadata = { title: "Admin: Invites" };

export default async function StaffInvitesPage() {
  await requireStaffUser();
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  // ponytail: full-table scan, same as the Leads page; paginate past a few hundred.
  const leads = (await listRecords<Invite>("leads")).sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
  const groups = [
    { title: "Invited", empty: "No open invites.", rows: leads.filter((l) => l.status === "invited") },
    { title: "Joined", empty: "Nobody has joined yet.", rows: leads.filter((l) => l.status === "converted") },
    {
      title: "Asked to join",
      empty: "Nobody new has asked.",
      rows: leads.filter((l) => l.source === "waitlist" && !["invited", "converted", "lost"].includes(l.status)),
    },
  ];

  return (
    <div className="fade-up">
      <StaffHeader title="Invites" desc="Post Train is in closed beta. Only people you invite here can make an account, and it's free for them." />

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[340px_minmax(0,1fr)]">
        <InviteForm />
        <div className="flex min-w-0 flex-col gap-8">
          {groups.map((g) => (
            <section key={g.title}>
              <h2 className="text-lg font-bold">
                {g.title} <span className="font-medium text-muted">{g.rows.length}</span>
              </h2>
              {g.rows.length === 0 ? (
                <p className="mt-2 text-sm text-muted">{g.empty}</p>
              ) : (
                <ul className="mt-2 divide-y divide-line">
                  {g.rows.map((l) => (
                    <InviteRow
                      key={l.id}
                      email={l.email}
                      status={l.status}
                      date={new Date(l.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      link={l.status === "invited" ? inviteLink(l.id, origin) : null}
                    />
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
