import Link from "next/link";
import { AuthForm } from "./auth-form";
import { WaitlistForm } from "./waitlist-form";
import { MarketingNav } from "@/app/(marketing)/marketing-nav";
import { MarketingFooter } from "@/app/(marketing)/marketing-footer";
import { getSessionUser } from "@/lib/auth";

export async function AuthShell({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return (
    <div className="bg-surface">
      <MarketingNav
        user={user ? { name: user.display_name || user.email, isStaff: !!user.is_staff } : null}
      />
      <main className="grid min-h-[calc(100dvh-4rem)] lg:grid-cols-2">
        <div className="flex justify-center px-4 py-12 sm:items-center sm:py-16">
          <div className="fade-up w-full max-w-sm">{children}</div>
        </div>
        <aside className="relative hidden overflow-hidden bg-stage lg:block">
          <div className="absolute inset-0 grid grid-cols-2 gap-3 p-6" aria-hidden>
            {[["maya", "jordan"], ["priya", "leo"]].map((column, i) => (
              <div key={i} className={`flex flex-col gap-3 ${i ? "-mt-40" : "-mt-12"}`}>
                {column.map((name) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={name} src={`/ai-personas/${name}.webp`} alt="" className="aspect-[9/16] w-full rounded-3xl object-cover" />
                ))}
              </div>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-page via-page/90 to-transparent p-10 pt-40">
            <p className="max-w-md font-display text-4xl font-bold text-balance">Post once. Show up on every feed.</p>
          </div>
        </aside>
      </main>
      <MarketingFooter />
    </div>
  );
}

export function AuthCard({ mode }: { mode: "signin" | "signup" }) {
  const googleConfigured = !!process.env.GOOGLE_CLIENT_ID;

  if (mode === "signup") {
    return (
      <AuthShell>
        <div className="card overflow-hidden">
          <div className="p-8">
            <h1 className="text-3xl font-bold tracking-tight">Join the waitlist</h1>
            <p className="mt-1.5 text-sm text-muted">
              We&apos;re still finishing Post Train. Drop your email and we&apos;ll let you in as soon
              as a spot opens up.
            </p>
            <div className="mt-6">
              <WaitlistForm />
            </div>
          </div>
        </div>
        <p className="mt-5 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/signin" className="font-semibold text-primary-deep">
            Log in
          </Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="card overflow-hidden">
        <div className="p-8">
          <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-1.5 text-sm text-muted">Log in to keep your posting streak going.</p>
          <div className="mt-6 flex flex-col gap-3">
            <a
              href={googleConfigured ? "/api/auth/google" : undefined}
              aria-disabled={!googleConfigured}
              title={
                googleConfigured
                  ? "Continue with Google"
                  : "Google OAuth isn't configured in this build — set GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET"
              }
              className={`btn-subtle w-full ${googleConfigured ? "" : "cursor-not-allowed opacity-50"}`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52Z"
                  fill="#EA4335"
                />
              </svg>
              Continue with Google
            </a>
            <div className="flex items-center gap-3 text-xs text-muted">
              <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
            </div>
            <AuthForm />
          </div>
        </div>
      </div>
      <p className="mt-5 text-center text-sm text-muted">
        New here?{" "}
        <Link href="/create-account" className="font-semibold text-primary-deep">
          Join the waitlist
        </Link>
      </p>
    </AuthShell>
  );
}
