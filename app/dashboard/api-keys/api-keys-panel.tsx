"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { CopyField, ActionButton, FormDialog } from "@/components/interactive";

type KeyRow = {
  id: string;
  name: string;
  key_prefix: string;
  last4: string;
  last_used_at: string | null;
  created_at: string;
};

export function ApiKeysPanel({ hasAccess, keys, children }: { hasAccess: boolean; keys: KeyRow[]; children: React.ReactNode }) {
  const router = useRouter();
  const [freshKey, setFreshKey] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const [createError, setCreateError] = useState<string | null>(null);

  async function createKey(name: string) {
    setCreateError(null);
    const res = await fetch("/api/app/api-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setCreateError(data?.error?.message ?? "Could not create key.");
      return;
    }
    setCreating(false);
    setFreshKey(data.key);
    router.refresh();
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">API Keys</h1>
          <p className="mt-1 text-sm text-muted">
            Post from your own code, or from Claude.
          </p>
        </div>
        <button
          className="btn-primary"
          disabled={!hasAccess}
          onClick={() => setCreating(true)}
          title={hasAccess ? undefined : "Included with any paid plan"}
        >
          <Icon name="plus" size={15} /> Create key
        </button>
      </div>

      {!hasAccess && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-warning-bg p-5">
          <div>
            <p className="font-bold text-warning-ink">Paid plan required</p>
            <p className="text-sm text-warning-ink/90">
              The API comes with every paid plan. Upgrade to create keys and connect Claude.
            </p>
          </div>
          <Link href="/dashboard/settings/billing" className="btn-warning">
            Manage Billing
          </Link>
        </div>
      )}

      {freshKey && (
        <div className="mt-5 rounded-2xl bg-primary-soft p-5">
          <p className="text-sm font-bold text-primary-dark">
            Here&apos;s your new key. Copy it now, it won&apos;t be shown again.
          </p>
          <div className="mt-2">
            <CopyField value={freshKey} />
          </div>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-10">
      <section>
        <h2 className="text-lg font-bold">Your keys</h2>
        {keys.length === 0 ? (
          <div className="mt-3 rounded-2xl bg-page p-8">
            <p className="font-bold">No keys yet</p>
            <p className="mt-1 text-sm text-muted">Create one and use it in the request on this page.</p>
          </div>
        ) : (
          <div className="card mt-3 divide-y divide-line">
            {keys.map((k) => (
              <div key={k.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{k.name}</p>
                  <p className="text-xs text-muted">
                    created {new Date(k.created_at).toLocaleDateString()}
                    {k.last_used_at
                      ? ` · last used ${new Date(k.last_used_at).toLocaleDateString()}`
                      : " · never used"}
                  </p>
                </div>
                <code className="rounded-md bg-page px-2 py-1 font-mono text-xs text-muted">
                  {k.key_prefix}…{k.last4}
                </code>
                <ActionButton
                  endpoint="/api/app/api-keys"
                  method="DELETE"
                  body={{ id: k.id }}
                  confirmText={`Revoke “${k.name}”? Requests with it will fail immediately.`}
                  className="btn-subtle !py-1.5 text-xs !text-danger"
                >
                  Revoke
                </ActionButton>
              </div>
            ))}
          </div>
        )}
      </section>
      {children}
      </div>

      <aside className="rounded-2xl bg-stage p-5 lg:sticky lg:top-20">
        <h2 className="font-bold">Your first request</h2>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-page p-4 font-mono text-xs leading-6">{`curl ${origin}/api/v1/posts \\
  -H "Authorization: Bearer pt_live_…"`}</pre>
        <p className="mt-3 text-sm text-muted">Lists your posts. Anyone holding a key can post to your channels, so keep it out of public code.</p>
        <Link href="/docs/api" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold hover:underline">
          API docs <Icon name="external" size={14} />
        </Link>
      </aside>
      </div>
      {creating && (
        <FormDialog
          title="Create API key"
          message="Name this key so you can recognize where it is used."
          fields={[
            {
              name: "name",
              label: "Key name",
              defaultValue: "My API key",
              placeholder: "agent-bot",
              required: true,
            },
          ]}
          confirmLabel="Create key"
          error={createError}
          onCancel={() => setCreating(false)}
          onSubmit={(values) => createKey(values.name)}
        />
      )}
    </>
  );
}

export function WebhookForm({ initial }: { initial: string }) {
  const [url, setUrl] = useState(initial);
  const [saved, setSaved] = useState(false);
  const valid = url === "" || /^https?:\/\/.+\..+/.test(url);
  return (
    <div className="flex items-center gap-2">
      <input
        className="input"
        placeholder="https://your-server.com/webhook"
        value={url}
        onChange={(e) => {
          setUrl(e.target.value);
          setSaved(false);
        }}
        aria-label="Webhook URL"
      />
      <button
        className="btn-primary shrink-0"
        disabled={!valid || (url === initial && !saved)}
        onClick={async () => {
          await fetch("/api/app/workspace", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ webhook_url: url }),
          });
          setSaved(true);
        }}
      >
        {saved ? "Saved" : "Save"}
      </button>
    </div>
  );
}
