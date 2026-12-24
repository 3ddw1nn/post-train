import { requireStaffUser } from "@/lib/auth";
import { listRecords } from "@/lib/db";
import { Pill } from "@/components/ui";
import { LeadDetail } from "@/components/interactive";
import { UserAvatar } from "@/components/avatar-menu";
import { FilterPills, SplitRow, SplitView, StaffHeader } from "@/components/staff-ui";

export const metadata = { title: "Admin: Leads" };

type LeadRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  message: string | null;
  status: string;
  source: string | null;
  page_path: string | null;
  referrer: string | null;
  notes: string | null;
  created_at: string;
};

const STATUS_TONE: Record<string, "success" | "neutral" | "warning" | "locked" | "info"> = {
  new: "info",
  invited: "info",
  contacted: "warning",
  qualified: "success",
  unqualified: "neutral",
  converted: "success",
  lost: "locked",
};

export default async function StaffLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; source?: string; leadId?: string }>;
}) {
  await requireStaffUser();
  const { q, status, source, leadId } = await searchParams;
  const allLeads = await listRecords<LeadRow>("leads");
  const query = (q ?? "").trim().toLowerCase();

  // ponytail: naive full-table scan/filter — fine at this lead volume; upgrade to a
  // Convex search index (or paginate) once leads grow past a few hundred.
  const results = allLeads
    .filter((l) => !status || l.status === status)
    .filter((l) => !source || l.source === source)
    .filter(
      (l) =>
        !query ||
        l.name.toLowerCase().includes(query) ||
        l.email.toLowerCase().includes(query) ||
        (l.company ?? "").toLowerCase().includes(query) ||
        (l.message ?? "").toLowerCase().includes(query)
    )
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

  const detail = leadId ? results.find((l) => l.id === leadId) ?? allLeads.find((l) => l.id === leadId) : null;
  const qs = (extra: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (source) params.set("source", source);
    Object.entries(extra).forEach(([k, v]) => (v ? params.set(k, v) : params.delete(k)));
    return `?${params.toString()}`;
  };

  const facts = detail
    ? [
        ["Phone", detail.phone],
        ["Company", detail.company],
        ["Message", detail.message],
        ["Page", detail.page_path],
        ["Came from", detail.referrer],
        ["Source", detail.source],
        ["Added", new Date(detail.created_at).toLocaleString()],
      ].filter(([, v]) => v)
    : [];

  return (
    <div className="fade-up">
      <StaffHeader
        title="Leads"
        desc="Everyone who left their details, plus the old waitlist."
        search={{ q, placeholder: "Name, email or company", keep: { status, source } }}
      />
      <FilterPills
        items={[
          { label: "All", href: qs({ status: undefined, source: undefined, leadId: undefined }), active: !status && !source, count: allLeads.length },
          {
            label: "Waitlist",
            href: qs({ source: source ? undefined : "waitlist" }),
            active: source === "waitlist",
            count: allLeads.filter((l) => l.source === "waitlist").length,
          },
          ...Object.keys(STATUS_TONE)
            .map((s) => ({ label: s, href: qs({ status: s }), active: status === s, count: allLeads.filter((l) => l.status === s).length }))
            .filter((i) => i.count > 0 || i.active),
        ]}
      />
      <SplitView
        empty="Pick a lead to see the details and add notes."
        list={
          results.length === 0 ? (
            <li className="rounded-2xl bg-page p-8 text-center text-sm text-muted">No leads here.</li>
          ) : (
            results.map((l) => (
              <SplitRow
                key={l.id}
                href={qs({ leadId: l.id })}
                active={l.id === leadId}
                icon={<UserAvatar name={l.name || l.email} size={40} />}
                title={l.name || l.email}
                sub={l.name ? l.email : l.company ?? undefined}
                right={<Pill tone={STATUS_TONE[l.status] ?? "neutral"}><span className="capitalize">{l.status}</span></Pill>}
              />
            ))
          )
        }
        detail={
          detail && (
            <>
              <h2 className="truncate text-xl font-bold">{detail.name || detail.email}</h2>
              {detail.name && <p className="truncate text-sm text-muted">{detail.email}</p>}
              <dl className="mb-6 mt-5 flex flex-col gap-2.5 text-sm">
                {facts.map(([k, v]) => (
                  <div key={k} className="flex gap-3">
                    <dt className="w-24 shrink-0 text-muted">{k}</dt>
                    <dd className="min-w-0 whitespace-pre-wrap break-words">{v}</dd>
                  </div>
                ))}
              </dl>
              <LeadDetail key={detail.id} leadId={detail.id} status={detail.status} notes={detail.notes} />
            </>
          )
        }
      />
    </div>
  );
}
