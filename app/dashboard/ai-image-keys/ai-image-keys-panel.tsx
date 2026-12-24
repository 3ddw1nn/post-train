"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { ActionButton, FormDialog } from "@/components/interactive";

type KeyRow = { id: string; provider: string; last4: string; created_at: string };
type Provider = { id: string; label: string; consoleUrl: string };

export function AiImageKeysPanel({
  hasAccess,
  keys,
  providers,
}: {
  hasAccess: boolean;
  keys: KeyRow[];
  providers: Provider[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Provider | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function saveKey(providerId: string, apiKey: string) {
    setSaveError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/app/image-gen-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: providerId, apiKey }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setSaveError(data?.error?.message ?? "Could not save key.");
        return;
      }
      setEditing(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold">AI Image Keys</h1>
        <p className="mt-1 max-w-xl text-sm text-muted">
          Bring your own image model to Slideshow Studio. Without a key, it falls back to ours where we have one set up.
        </p>
      </div>

      {!hasAccess && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-warning-bg p-5">
          <div>
            <p className="font-bold text-warning-ink">Paid plan needed</p>
            <p className="text-sm text-warning-ink/90">
              AI images are part of Studio, which comes with every paid plan.
            </p>
          </div>
          <Link href="/dashboard/settings/billing" className="btn-warning">
            Manage Billing
          </Link>
        </div>
      )}

      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {providers.map((provider) => {
          const key = keys.find((k) => k.provider === provider.id);
          const [name, model] = provider.label.split(" (");
          return (
            <li key={provider.id} className="card flex flex-col p-6">
              <h2 className="text-xl font-bold">{name}</h2>
              {model && <p className="text-sm text-muted">{model.replace(")", "")}</p>}
              <p className="mt-6 text-sm">
                {key ? (
                  <span className="flex items-center gap-2 font-semibold">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
                    Using your key <code className="font-mono text-xs text-muted">••••{key.last4}</code>
                  </span>
                ) : (
                  <a href={provider.consoleUrl} target="_blank" rel="noreferrer" className="font-semibold text-primary-deep hover:underline">
                    Get a key <Icon name="external" size={12} className="inline" />
                  </a>
                )}
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  className={key ? "btn-subtle" : "btn-primary"}
                  disabled={!hasAccess}
                  aria-label={`${key ? "Replace" : "Add"} your ${name} key`}
                  onClick={() => setEditing(provider)}
                >
                  {key ? "Replace" : "Add key"}
                </button>
                {key && (
                  <ActionButton
                    endpoint="/api/app/image-gen-keys"
                    method="DELETE"
                    body={{ id: key.id }}
                    confirmText={`Remove your ${provider.label} key? Studio will go back to using ours.`}
                    className="btn-subtle !text-danger"
                  >
                    Remove
                  </ActionButton>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 flex items-center gap-2 text-sm text-muted">
        <Icon name="lock" size={14} /> Keys are encrypted, only used to make your images, and never shown again.
      </p>

      {editing && (
        <FormDialog
          title={`${editing.label} key`}
          message="Paste the API key from that provider's console. It's encrypted before it's stored."
          fields={[{ name: "apiKey", label: "API key", type: "password", placeholder: "sk-...", required: true }]}
          confirmLabel="Save key"
          busy={saving}
          error={saveError}
          onCancel={() => {
            setEditing(null);
            setSaveError(null);
          }}
          onSubmit={(values) => saveKey(editing.id, values.apiKey)}
        />
      )}
    </>
  );
}
