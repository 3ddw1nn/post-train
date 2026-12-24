"use client";

import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export type ConnectedApp = {
  client_id: string;
  client_name: string;
  scope: string;
  created_at: string;
};

/**
 * OAuth clients (Claude and friends) this user has approved. Disconnecting
 * revokes every refresh token the client holds, so it can't mint new access
 * tokens — its current one still works until it expires, at most an hour.
 */
export function ConnectedApps({ apps }: { apps: ConnectedApp[] }) {
  const router = useRouter();

  async function disconnect(clientId: string, name: string) {
    if (!confirm(`Disconnect ${name}? It will lose access to this workspace within the hour.`)) return;
    await fetch("/api/app/oauth-grants", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: clientId }),
    });
    router.refresh();
  }

  return (
    <section>
      <h2 className="text-lg font-bold">Connected apps</h2>
      {apps.length === 0 ? (
        <p className="mt-3 rounded-2xl bg-page p-6 text-sm text-muted">
          Nothing connected yet. Add Post Train to Claude and it shows up here once you approve it.{" "}
          <a href="/mcp" className="font-semibold text-primary-deep hover:underline">How to connect</a>
        </p>
      ) : (
        <ul className="card mt-3 divide-y divide-line">
          {apps.map((app) => (
            <li key={app.client_id} className="flex flex-wrap items-center gap-3 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{app.client_name}</p>
                <p className="text-xs text-muted">
                  {app.scope
                    .split(" ")
                    .map((s) => (s === "read" ? "Read" : "Publish"))
                    .join(" · ")}{" "}
                  · connected {new Date(app.created_at).toLocaleDateString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => disconnect(app.client_id, app.client_name)}
                className="btn !py-1.5 text-xs font-semibold text-danger hover:bg-raised"
              >
                <Icon name="x" size={13} strokeWidth={2.5} /> Disconnect
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
