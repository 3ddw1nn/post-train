import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { findInvite } from "@/lib/invites";
import { AuthCard } from "@/components/auth-card";

export const metadata = { title: "Create account", referrer: "no-referrer" as const };

export default async function CreateAccountPage({ searchParams }: { searchParams: Promise<{ invite?: string }> }) {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  const { invite: token } = await searchParams;
  const invite = token ? await findInvite(String(token)) : null;
  return (
    <AuthCard mode="signup" invite={invite ? { token: String(token), email: invite.email } : null} badInvite={!!token && !invite} />
  );
}
