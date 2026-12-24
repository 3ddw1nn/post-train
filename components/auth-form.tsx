"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Logs in, or creates the invited account when `invite` is given. */
export function AuthForm({ invite }: { invite?: { token: string; email: string } }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const res = await fetch(invite ? "/api/auth/signup" : "/api/auth/signin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        invite: invite?.token,
        password: form.get("password"),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setError(data?.error?.message ?? "Something went wrong.");
      setBusy(false);
      return;
    }
    router.push(data.redirect);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <input
        name="email"
        type="email"
        required
        aria-label="Email"
        defaultValue={invite?.email}
        readOnly={!!invite}
        placeholder="you@example.com"
        className="input"
        autoComplete="email"
      />
      <input
        name="password"
        type="password"
        required
        minLength={8}
        aria-label="Password"
        placeholder="Password (8+ characters)"
        className="input"
        autoComplete={invite ? "new-password" : "current-password"}
      />
      {error && <p className="text-sm font-medium text-danger">{error}</p>}
      <button className="btn-primary w-full" disabled={busy}>
        {busy ? "One moment…" : invite ? "Create account" : "Log in"}
      </button>
    </form>
  );
}
