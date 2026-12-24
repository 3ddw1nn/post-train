import Link from "next/link";
import { Icon } from "./icons";

/** Page title with an optional search box that submits to the same page. */
export function StaffHeader({
  title,
  desc,
  search,
}: {
  title: string;
  desc?: string;
  /** `keep` is carried along as hidden fields so searching doesn't drop other filters. */
  search?: { q?: string; placeholder: string; keep?: Record<string, string | undefined> };
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        {desc && <p className="mt-1 text-sm text-muted">{desc}</p>}
      </div>
      {search && (
        <form className="relative w-full sm:w-72" role="search">
          {Object.entries(search.keep ?? {}).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
          <Icon name="search" size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            name="q"
            defaultValue={search.q}
            placeholder={search.placeholder}
            aria-label={search.placeholder}
            className="input h-10 !rounded-full !pl-10"
          />
        </form>
      )}
    </div>
  );
}

export function FilterPills({ items }: { items: { label: string; href: string; active: boolean; count?: number }[] }) {
  return (
    <div className="mt-6 flex gap-1 overflow-x-auto">
      {items.map((i) => (
        <Link
          key={i.label}
          href={i.href}
          aria-current={i.active || undefined}
          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold capitalize transition-colors ${
            i.active ? "bg-ink text-page" : "text-muted hover:bg-raised hover:text-ink"
          }`}
        >
          {i.label} {i.count !== undefined && <span className="opacity-60">{i.count}</span>}
        </Link>
      ))}
    </div>
  );
}

export function StatRow({ stats }: { stats: { label: string; value: string | number; note?: string }[] }) {
  return (
    <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col rounded-2xl bg-page p-5">
          <dt className="text-sm font-semibold text-muted">{s.label}</dt>
          <dd className="mt-2 text-4xl font-bold tracking-tight">{s.value}</dd>
          {s.note && <dd className="mt-1 text-sm text-muted">{s.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** List on the left, whatever you picked on the right. On a phone the pick comes first. */
export function SplitView({ list, detail, empty }: { list: React.ReactNode; detail: React.ReactNode; empty: string }) {
  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <ul className="flex flex-col gap-1">{list}</ul>
      {detail ? (
        <div className="card p-6 max-lg:order-first lg:sticky lg:top-6">{detail}</div>
      ) : (
        <p className="rounded-2xl bg-page p-10 text-center text-sm text-muted max-lg:hidden">{empty}</p>
      )}
    </div>
  );
}

export function SplitRow({
  href,
  active,
  icon,
  title,
  sub,
  right,
}: {
  href: string;
  active: boolean;
  icon: React.ReactNode;
  title: string;
  sub?: string;
  right?: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        aria-current={active || undefined}
        className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors ${active ? "bg-raised" : "hover:bg-page"}`}
      >
        {icon}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">{title}</span>
          {sub && <span className="block truncate text-sm text-muted">{sub}</span>}
        </span>
        {right}
      </Link>
    </li>
  );
}
