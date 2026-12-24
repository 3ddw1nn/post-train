import { redirect } from "next/navigation";
import { requireOnboardedUser } from "@/lib/auth";
import { getSubscription } from "@/lib/billing";
import { entitled, isBetaTester } from "@/lib/entitlements";
import { PlanPicker } from "@/components/plan-picker";

export const metadata = { title: "Plans" };

export default async function PlansPage() {
  const user = await requireOnboardedUser();
  const sub = await getSubscription(user.id);
  if (isBetaTester(sub)) redirect("/dashboard/settings/billing");
  return (
    <div className="mx-auto max-w-4xl">
      <PlanPicker currentPlan={entitled(sub) ? sub!.plan : undefined} />
    </div>
  );
}
