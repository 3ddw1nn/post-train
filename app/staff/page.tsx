import { requireStaffUser } from "@/lib/auth";
import { getSubscription } from "@/lib/billing";
import { planLabel } from "@/lib/entitlements";
import { listRecords } from "@/lib/db";
import { Pill } from "@/components/ui";
import { UserAvatar } from "@/components/avatar-menu";
import { SplitRow, SplitView, StaffHeader } from "@/components/staff-ui";
import { AccountAvatar } from "@/components/platform-icon";
import { platform as platformOf } from "@/lib/platforms";

export const metadata = { title: "Admin: Users" };

type UserRow = { id: string; email: string; display_name: string; is_staff?: number; created_at: string };
type WorkspaceRow = { id: string; name: string; owner_id: string };
type MemberRow = { workspace_id: string; user_id: string; role: string };
type AccountRow = { workspace_id: string; platform: string; username: string; status: string };

export default async function StaffUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; userId?: string }>;
}) {
  await requireStaffUser();
  const { q, userId } = await searchParams;
  const allUsers = (await listRecords<UserRow>("users")).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  const query = (q ?? "").trim().toLowerCase();
  // ponytail: naive full-table scan/filter — fine at this user count; upgrade to a
  // Convex search index (or paginate) once the user base grows past a few hundred.
  const results = query
    ? allUsers.filter(
        (u) => u.email.toLowerCase().includes(query) || (u.display_name ?? "").toLowerCase().includes(query)
      )
    : allUsers;

  let detail: {
    user: UserRow;
    sub: Awaited<ReturnType<typeof getSubscription>>;
    workspaces: { workspace: WorkspaceRow; role: string; accounts: AccountRow[] }[];
  } | null = null;

  if (userId) {
    const target = allUsers.find((u) => u.id === userId);
    if (target) {
      const [memberships, allWorkspaces, allAccounts, sub] = await Promise.all([
        listRecords<MemberRow>("workspace_members", { user_id: userId }),
        listRecords<WorkspaceRow>("workspaces"),
        listRecords<AccountRow>("social_accounts"),
        getSubscription(userId),
      ]);
      const workspaces = memberships
        .map((m) => {
          const workspace = allWorkspaces.find((w) => w.id === m.workspace_id);
          if (!workspace) return null;
          return { workspace, role: m.role, accounts: allAccounts.filter((a) => a.workspace_id === workspace.id) };
        })
        .filter((w): w is NonNullable<typeof w> => w !== null);
      detail = { user: target, sub, workspaces };
    }
  }

  const date = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="fade-up">
      <StaffHeader
        title="Users"
        desc={`${allUsers.length} ${allUsers.length === 1 ? "person has" : "people have"} an account.`}
        search={{ q, placeholder: "Name or email" }}
      />
      <SplitView
        empty="Pick someone to see their plan, workspaces and channels."
        list={
          results.length === 0 ? (
            <li className="rounded-2xl bg-page p-8 text-center text-sm text-muted">Nobody matches that.</li>
          ) : (
            results.map((u) => (
              <SplitRow
                key={u.id}
                href={`/staff?${new URLSearchParams({ ...(q ? { q } : {}), userId: u.id })}`}
                active={u.id === userId}
                icon={<UserAvatar name={u.display_name || u.email} size={40} />}
                title={u.display_name || u.email}
                sub={u.email}
                right={u.is_staff ? <Pill tone="neutral">Admin</Pill> : <span className="text-xs text-muted">{date(u.created_at)}</span>}
              />
            ))
          )
        }
        detail={
          detail && (
            <>
              <div className="flex items-center gap-4">
                <UserAvatar name={detail.user.display_name || detail.user.email} size={56} />
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-bold">{detail.user.display_name || detail.user.email}</h2>
                  <p className="truncate text-sm text-muted">{detail.user.email}</p>
                </div>
              </div>
              <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-muted">Plan</dt>
                  <dd className="mt-0.5 font-bold">{detail.user.is_staff ? "Admin" : planLabel(detail.sub) ?? "None"}</dd>
                </div>
                <div>
                  <dt className="text-muted">Joined</dt>
                  <dd className="mt-0.5 font-bold">{date(detail.user.created_at)}</dd>
                </div>
              </dl>
              {detail.workspaces.length === 0 && <p className="mt-6 text-sm text-muted">No workspaces yet.</p>}
              {detail.workspaces.map(({ workspace, role, accounts }) => (
                <section key={workspace.id} className="mt-6 border-t border-line pt-5">
                  <h3 className="flex items-baseline justify-between gap-3 font-bold">
                    <span className="truncate">{workspace.name}</span>
                    <span className="text-sm font-medium capitalize text-muted">{role}</span>
                  </h3>
                  {accounts.length === 0 ? (
                    <p className="mt-2 text-sm text-muted">No channels connected.</p>
                  ) : (
                    <ul className="mt-3 flex flex-col gap-2.5">
                      {accounts.map((a, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm">
                          <AccountAvatar username={a.username} platformId={a.platform} size={30} />
                          <span className="min-w-0 flex-1 truncate font-semibold">{a.username}</span>
                          {a.status === "active" ? (
                            <span className="text-muted">{platformOf(a.platform)?.name}</span>
                          ) : (
                            <Pill tone="warning">{a.status === "needs_reauth" ? "Needs reconnecting" : a.status}</Pill>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </>
          )
        }
      />
    </div>
  );
}
