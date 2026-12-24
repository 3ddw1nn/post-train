import { requireStaffUser } from "@/lib/auth";
import { listRecords } from "@/lib/db";
import { relativeTime } from "@/lib/format";
import { UserAvatar } from "@/components/avatar-menu";
import { StaffHeader } from "@/components/staff-ui";

export const metadata = { title: "Admin: Feedback" };

type UserRow = { id: string; email: string; display_name: string };
type FeedbackRow = { id: string; user_id: string; body: string; created_at: string };

export default async function StaffFeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireStaffUser();
  const { q } = await searchParams;
  const [items, users] = await Promise.all([
    listRecords<FeedbackRow>("feedback"),
    listRecords<UserRow>("users"),
  ]);
  const userById = new Map(users.map((u) => [u.id, u]));
  const query = (q ?? "").trim().toLowerCase();

  // ponytail: naive full-table scan/filter — fine at this feedback volume; upgrade to a
  // Convex search index (or paginate) once it grows past a few hundred.
  const results = items
    .filter((f) => {
      if (!query) return true;
      const u = userById.get(f.user_id);
      return (
        f.body.toLowerCase().includes(query) ||
        (u ? u.email.toLowerCase().includes(query) || (u.display_name ?? "").toLowerCase().includes(query) : false)
      );
    })
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

  return (
    <div className="fade-up">
      <StaffHeader title="Feedback" desc="What people sent from the Share feedback button." search={{ q, placeholder: "Words or a name" }} />

      {results.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-page p-12 text-center text-sm text-muted">
          {items.length === 0 ? "No feedback yet." : "Nothing matches that."}
        </p>
      ) : (
        <div className="mt-6 gap-4 md:columns-2">
          {results.map((f) => {
            const u = userById.get(f.user_id);
            const name = u ? u.display_name || u.email : "Someone";
            return (
              <article key={f.id} className="mb-4 break-inside-avoid rounded-2xl bg-page p-6">
                <p className="whitespace-pre-wrap break-words leading-relaxed">{f.body}</p>
                <div className="mt-5 flex items-center gap-2.5 text-sm">
                  <UserAvatar name={name} size={28} />
                  <span className="min-w-0 truncate font-semibold">{name}</span>
                  <span className="ml-auto shrink-0 text-muted">{relativeTime(f.created_at)}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
