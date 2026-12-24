import Link from "next/link";
import { requireStaffUser } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { Icon } from "@/components/icons";
import { StaffNav } from "@/components/interactive";

export const metadata = { title: "Admin" };

const NAV = [
  {
    title: "People",
    items: [
      { label: "Users", href: "/staff", icon: "users" },
      { label: "Invites", href: "/staff/invites", icon: "mail" },
      { label: "Leads", href: "/staff/leads", icon: "megaphone" },
      { label: "Feedback", href: "/staff/feedback", icon: "comment" },
    ],
  },
  {
    title: "Numbers",
    items: [
      { label: "Analytics", href: "/staff/analytics", icon: "chart" },
      { label: "Billing", href: "/staff/billing", icon: "card" },
    ],
  },
  {
    title: "Files",
    items: [
      { label: "Libraries", href: "/staff/libraries", icon: "folder" },
      { label: "Storage", href: "/staff/storage", icon: "cube" },
    ],
  },
];

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  await requireStaffUser();

  return (
    <div className="min-h-screen bg-page">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[232px] lg:block">
        <nav aria-label="Admin" className="flex h-full flex-col overflow-y-auto p-3">
          <Link href="/staff" className="flex items-center gap-2 px-2 py-2">
            <Logo size={24} />
          </Link>
          <Link href="/dashboard" className="btn-subtle mt-3">
            <Icon name="chevronLeft" size={15} /> Back to app
          </Link>
          {NAV.map((g) => (
            <div key={g.title} className="mt-6">
              <p className="mb-1 px-2.5 text-sm text-muted">{g.title}</p>
              <StaffNav items={g.items} />
            </div>
          ))}
        </nav>
      </aside>

      <header className="sticky top-0 z-30 border-b border-line bg-page lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Logo size={20} />
          <Link href="/dashboard" className="btn-subtle !py-1.5">Back to app</Link>
        </div>
        <nav aria-label="Admin" className="overflow-x-auto px-3 pb-2">
          <StaffNav items={NAV.flatMap((g) => g.items)} className="w-max flex-row" />
        </nav>
      </header>

      <div className="lg:py-2 lg:pl-[232px] lg:pr-2">
        <main className="min-h-[calc(100dvh-6rem)] bg-surface lg:min-h-[calc(100dvh-1rem)] lg:rounded-2xl lg:border lg:border-line">
          <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
