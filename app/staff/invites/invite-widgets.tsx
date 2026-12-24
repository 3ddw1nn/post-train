"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type InviteResult = { emailed: string[]; notEmailed: string[]; alreadyJoined: string[] };

async function callInvites(method: "POST" | "DELETE", body: Record<string, string>) {
  const res = await fetch("/api/staff/invites", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok) throw new Error(data?.error?.message ?? "Something went wrong. Try again.");
  return data;
}

function summary({ emailed, notEmailed, alreadyJoined }: InviteResult) {
  return [
    emailed.length && `Emailed ${emailed.join(", ")}.`,
    notEmailed.length && `Invited ${notEmailed.join(", ")}, but the email didn't send. Copy the link below and send it yourself.`,
    alreadyJoined.length && `${alreadyJoined.join(", ")} already ${alreadyJoined.length === 1 ? "has" : "have"} an account.`,
  ]
    .filter(Boolean)
    .join(" ");
}

export function InviteForm() {
  const router = useRouter();
  const [emails, setEmails] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; error?: boolean } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      setNote({ text: summary(await callInvites("POST", { emails })) });
      setEmails("");
      router.refresh();
    } catch (err) {
      setNote({ text: (err as Error).message, error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-page p-5 lg:sticky lg:top-6">
      <label htmlFor="invite-emails" className="text-lg font-bold">
        Who do you want to invite?
      </label>
      <textarea
        id="invite-emails"
        className="input mt-3 !bg-surface"
        rows={5}
        required
        value={emails}
        onChange={(e) => setEmails(e.target.value)}
        placeholder="maya@example.com, leo@example.com"
      />
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button className="btn-primary" disabled={busy}>
          {busy ? "Sending…" : "Send invites"}
        </button>
        <p role="status" className={`min-w-0 flex-1 break-words text-sm ${note?.error ? "text-danger" : "text-muted"}`}>
          {note?.text ?? "Separate emails with commas or new lines."}
        </p>
      </div>
    </form>
  );
}

export function InviteRow({ email, status, date, link }: { email: string; status: string; date: string; link: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function run(action: () => Promise<string>) {
    setBusy(true);
    try {
      setNote(await action());
      router.refresh();
    } catch (err) {
      setNote((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const send = () =>
    run(async () => {
      const result: InviteResult = await callInvites("POST", { emails: email });
      return result.emailed.length ? "Email sent" : result.alreadyJoined.length ? "Already has an account" : "Email didn't send. Copy the link.";
    });

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3.5 text-sm">
      <span className="min-w-0 flex-1 basis-48">
        <span className="block truncate font-semibold">{email}</span>
        <span className="text-xs text-muted" role="status">
          {note || date}
        </span>
      </span>
      {link && (
        <>
          <button
            type="button"
            className="btn-subtle !px-3 !py-1.5 text-xs"
            onClick={() =>
              navigator.clipboard.writeText(link).then(
                () => setNote("Link copied"),
                () => window.prompt("Copy this invite link", link)
              )
            }
          >
            Copy link
          </button>
          <button type="button" className="btn-subtle !px-3 !py-1.5 text-xs" disabled={busy} onClick={send}>
            Resend
          </button>
          <button
            type="button"
            className="btn-subtle !px-3 !py-1.5 text-xs"
            disabled={busy}
            onClick={() => run(async () => (await callInvites("DELETE", { email }), "Invite turned off"))}
          >
            Turn off
          </button>
        </>
      )}
      {!link && status !== "converted" && (
        <button type="button" className="btn-primary !px-3 !py-1.5 text-xs" disabled={busy} onClick={send}>
          Invite
        </button>
      )}
    </li>
  );
}
