import { requireOnboardedUser } from "@/lib/auth";
import { currentWorkspace } from "@/lib/workspaces";
import { getSubscription } from "@/lib/billing";
import { apiAccess } from "@/lib/entitlements";
import { convexQuery } from "@/lib/db";
import { api } from "@/convex/_generated/api";
import { ApiKeysPanel, WebhookForm } from "./api-keys-panel";
import { ConnectedApps, type ConnectedApp } from "./connected-apps";
import { findClient, grantsForUser } from "@/lib/mcp-oauth";

export const metadata = { title: "API Keys" };

export default async function ApiKeysPage() {
  const user = await requireOnboardedUser();
  const ws = await currentWorkspace(user);
  const sub = await getSubscription(user.id);
  const hasAccess = apiAccess(sub);
  const keys = (await convexQuery<{
    id: string;
    name: string;
    key_prefix: string;
    last4: string;
    last_used_at: string | null;
    created_at: string;
    revoked_at: string | null;
  }[]>(api.apiKeys.listForWorkspace, { workspace_id: ws.id }))
    .filter((key) => !key.revoked_at)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  // One row per client, newest grant wins — a client that reconnected several
  // times should read as one connected app, not a stack of duplicates.
  const grants = await grantsForUser(user.id);
  const byClient = new Map<string, ConnectedApp>();
  for (const grant of grants.sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    const client = await findClient(grant.client_id);
    byClient.set(grant.client_id, {
      client_id: grant.client_id,
      client_name: client?.client_name ?? "Unknown app",
      scope: grant.scope,
      created_at: grant.created_at,
    });
  }
  const connectedApps = [...byClient.values()].reverse();

  return (
    <div className="fade-up">
      <ApiKeysPanel hasAccess={hasAccess} keys={keys}>
        <ConnectedApps apps={connectedApps} />
        <section>
          <h2 className="text-lg font-bold">Webhook</h2>
          <p className="mt-0.5 text-sm text-muted">We&apos;ll call this address when a post finishes, with the result for each platform.</p>
          <div className="card mt-3 p-5">
            <WebhookForm initial={ws.webhook_url ?? ""} />
            <p className="mt-3 text-sm text-muted">
              Check it came from us with the <code className="font-mono text-xs text-ink">X-Signature</code> header
              (HMAC-SHA256). Your signing secret:
            </p>
            <code className="mt-1.5 block break-all font-mono text-xs">{ws.webhook_secret}</code>
          </div>
        </section>
      </ApiKeysPanel>
    </div>
  );
}
