import Link from "next/link";
import { requireOnboardedUser } from "@/lib/auth";
import { getSubscription } from "@/lib/billing";
import { canCreatePosts } from "@/lib/entitlements";
import { FormatTiles } from "@/components/format-tiles";
import { Icon } from "@/components/icons";
import { PaywallCard } from "@/components/paywall-card";

export const metadata = { title: "Create a new post" };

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

      <div className="mt-6 flex items-center gap-1.5 text-sm text-muted">
        <Icon name="info" size={14} className="shrink-0" />
        <span>
          Missing an account?{" "}
          <Link href="/dashboard/connections" className="font-semibold text-primary-deep hover:underline">
            Connect more here
          </Link>
        </span>
      </div>
    </div>
  );
}
