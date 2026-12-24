import Link from "next/link";
import { requireOnboardedUser } from "@/lib/auth";
import { getSubscription } from "@/lib/billing";
import { canCreatePosts } from "@/lib/entitlements";
import { FormatTiles } from "@/components/format-tiles";
import { Icon } from "@/components/icons";
import { PaywallCard } from "@/components/paywall-card";

export const metadata = { title: "Create a new post" };

const OTHER_WAYS = [
  { href: "/dashboard/content-studio", icon: "sparkles", title: "Make it in Studio", desc: "Slideshows, thumbnails, grids and AI videos." },
  { href: "/dashboard/library", icon: "folder", title: "Use something finished", desc: "Pick from what's already in your Library." },
  { href: "/dashboard/batch-scheduler", icon: "stack", title: "Schedule a whole batch", desc: "Drop in lots of files and fill the calendar." },
];

export default async function CreateHub({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const user = await requireOnboardedUser();
  const { date } = await searchParams;
  const dateQ = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? `?date=${date}` : "";
  const sub = await getSubscription(user.id);
  if (!canCreatePosts(sub, user)) return <PaywallCard />;

  return (
    <div className="fade-up">
      <h1 className="text-3xl font-bold sm:text-4xl">What are you posting?</h1>
      <p className="mt-1.5 text-muted">Pick a format, then choose where it goes.</p>
      <div className="mt-8">
        <FormatTiles query={dateQ} showPlatforms />
      </div>

      <ul className="mt-10 grid gap-3 md:grid-cols-3">
        {OTHER_WAYS.map((w) => (
          <li key={w.href}>
            <Link href={w.href} className="flex h-full items-start gap-4 rounded-2xl bg-page p-5 transition-colors hover:bg-raised">
              <Icon name={w.icon} size={20} className="mt-0.5 shrink-0" />
              <span>
                <span className="block font-bold">{w.title}</span>
                <span className="mt-0.5 block text-sm text-muted">{w.desc}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-sm text-muted">
        Missing an account?{" "}
        <Link href="/dashboard/connections" className="font-semibold text-primary-deep hover:underline">
          Connect it here
        </Link>
      </p>
    </div>
  );
}
