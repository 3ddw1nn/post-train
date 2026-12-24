import { requireUser } from "@/lib/auth";
import { getSubscription } from "@/lib/billing";
import { isBetaTester } from "@/lib/entitlements";
import { SettingsTabs } from "./settings-tabs";

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const beta = isBetaTester(await getSubscription(user.id));
  return (
    <div className="fade-up">
      <h1 className="text-3xl font-bold">Settings</h1>
      <div className="mt-6 lg:grid lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-12">
        <SettingsTabs showPlans={!beta} />
        <div className="mt-6 min-w-0 lg:mt-0">{children}</div>
      </div>
    </div>
  );
}
