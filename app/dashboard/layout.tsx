import { requireOnboardedUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getSubscription } from "@/lib/billing";
import { planLabel, entitled } from "@/lib/entitlements";
import { currentWorkspace, workspacesForUser } from "@/lib/workspaces";
import { accountsForWorkspace } from "@/lib/accounts";
import { Sidebar } from "@/components/sidebar";
import { ChatLauncher } from "@/components/interactive";
import { DashboardPaywall } from "@/components/dashboard-paywall";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Hard gate: every /dashboard/* route redirects un-onboarded users to the wizard
  const user = await requireOnboardedUser();
  const [sub, workspaces] = await Promise.all([getSubscription(user.id), workspacesForUser(user.id)]);
  if (workspaces.length === 0) {
    redirect("/workspaces/new");
  }
  const ws = await currentWorkspace(user);
  const accounts = await accountsForWorkspace(ws.id);

  return (
    <div className="min-h-screen bg-page">
      <Sidebar
        displayName={user.display_name || user.email}
        planLabel={planLabel(sub)}
        workspaces={workspaces.map((w) => ({ id: w.id, name: w.name }))}
        currentWorkspaceId={ws.id}
        accounts={accounts.map((a) => ({ id: a.id, platform: a.platform, username: a.username, avatar_url: a.avatar_url, status: a.status }))}
        isStaff={!!user.is_staff}
        showDevMode={process.env.NODE_ENV !== "production"}
      />
      {/* The work area: a white sheet set into the grey frame the sidebar sits on. */}
      <div className="pt-14 lg:pl-[var(--pt-sidebar-width,232px)] lg:pt-2 lg:pr-2 lg:pb-2">
        <div className="min-h-[calc(100dvh-3.5rem)] bg-surface lg:min-h-[calc(100dvh-1rem)] lg:rounded-2xl lg:border lg:border-line lg:pt-12">
        <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 md:px-8 lg:pb-12">{children}</main>
        </div>
      </div>
      <ChatLauncher variant="app" />
      <DashboardPaywall show={!user.is_staff && !entitled(sub)} />
    </div>
  );
}
