import Link from "next/link";
import { requireStaffUser } from "@/lib/auth";
import { listRecords } from "@/lib/db";
import { listMedia } from "@/lib/media";
import { formatBytes } from "@/lib/format";
import { MediaThumb } from "@/components/media";
import { UserAvatar } from "@/components/avatar-menu";
import { SplitRow, StaffHeader } from "@/components/staff-ui";

export const metadata = { title: "Admin: Libraries" };

type UserRow = { id: string; email: string; display_name: string };
type WorkspaceRow = { id: string; name: string };
type MemberRow = { workspace_id: string; user_id: string; role: string };

export default async function StaffLibrariesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; userId?: string; workspaceId?: string }>;
}) {
  await requireStaffUser();
  const { q, userId, workspaceId } = await searchParams;
  const allUsers = await listRecords<UserRow>("users");
  const query = (q ?? "").trim().toLowerCase();
  // ponytail: naive full-table scan/filter — fine at this user count; upgrade to a
  // Convex search index (or paginate) once the user base grows past a few hundred.
  const results = query
    ? allUsers.filter(
        (u) => u.email.toLowerCase().includes(query) || (u.display_name ?? "").toLowerCase().includes(query)
      )
    : allUsers;

  const selectedUser = userId ? allUsers.find((u) => u.id === userId) : null;
  let workspaces: WorkspaceRow[] = [];
  if (selectedUser) {
    const [memberships, allWorkspaces] = await Promise.all([
      listRecords<MemberRow>("workspace_members", { user_id: selectedUser.id }),
      listRecords<WorkspaceRow>("workspaces"),
    ]);
    workspaces = memberships
      .map((m) => allWorkspaces.find((w) => w.id === m.workspace_id))
      .filter((w): w is WorkspaceRow => !!w);
  }
  const selectedWorkspace = workspaces.find((w) => w.id === workspaceId) ?? workspaces[0] ?? null;
  const media = selectedWorkspace ? (await listMedia(selectedWorkspace.id, 200)).data : [];

  const href = (extra: Record<string, string>) => `/staff/libraries?${new URLSearchParams({ ...(q ? { q } : {}), ...extra })}`;

  return (
    <div className="fade-up">
      <StaffHeader title="Libraries" desc="The files people have uploaded or made." search={{ q, placeholder: "Name or email" }} />

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <ul className="flex flex-col gap-1 max-lg:max-h-56 max-lg:overflow-y-auto">
          {results.map((u) => (
            <SplitRow
              key={u.id}
              href={href({ userId: u.id })}
              active={u.id === userId}
              icon={<UserAvatar name={u.display_name || u.email} size={34} />}
              title={u.display_name || u.email}
              sub={u.email}
            />
          ))}
          {results.length === 0 && <li className="p-3 text-sm text-muted">Nobody matches that.</li>}
        </ul>

        <section className="min-w-0">
          {!selectedUser ? (
            <p className="rounded-2xl bg-page p-10 text-center text-sm text-muted">Pick someone to see their files.</p>
          ) : !selectedWorkspace ? (
            <p className="rounded-2xl bg-page p-10 text-center text-sm text-muted">No workspaces yet.</p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1">
                  {workspaces.map((w) => (
                    <Link
                      key={w.id}
                      href={href({ userId: selectedUser.id, workspaceId: w.id })}
                      className={`rounded-full px-4 py-2 text-sm font-semibold ${
                        w.id === selectedWorkspace.id ? "bg-ink text-page" : "text-muted hover:bg-raised hover:text-ink"
                      }`}
                    >
                      {w.name}
                    </Link>
                  ))}
                </div>
                <p className="text-sm text-muted">
                  {media.length} {media.length === 1 ? "file" : "files"}
                </p>
              </div>
              {media.length === 0 ? (
                <p className="mt-4 rounded-2xl bg-page p-10 text-center text-sm text-muted">Nothing uploaded here.</p>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 xl:grid-cols-4">
                  {media.map((m) => (
                    <a key={m.id} href={`/api/media-file/${m.id}`} target="_blank" rel="noreferrer" className="min-w-0">
                      <span className="block aspect-square overflow-hidden rounded-2xl bg-page">
                        <MediaThumb media={m} size={0} fill />
                      </span>
                      <span className="mt-2 block truncate text-sm font-semibold" title={m.name}>{m.name}</span>
                      <span className="text-xs text-muted">{formatBytes(m.size_bytes)}</span>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
