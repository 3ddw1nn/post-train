import Link from "next/link";
import { AuthForm } from "./auth-form";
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
        <aside className="relative hidden overflow-hidden bg-block-pink lg:block">
          <div className="absolute -inset-y-24 inset-x-12 grid rotate-6 grid-cols-2 gap-4" aria-hidden>
            {[["maya", "jordan"], ["priya", "leo"]].map((column, i) => (
              <div key={i} className={`flex flex-col gap-3 ${i ? "-mt-40" : ""}`}>
                {column.map((name) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={name} src={`/ai-personas/${name}.webp`} alt="" className="aspect-[9/16] w-full rounded-3xl object-cover" />
                ))}
              </div>
            ))}
          </div>
        </aside>
      </main>
      <MarketingFooter />
    </div>
  );
}

function GoogleButton() {
  const googleConfigured = !!process.env.GOOGLE_CLIENT_ID;
  return (
    <>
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
    </>
  );
}

export function AuthCard({
  mode,
  invite,
  badInvite,
}: {
  mode: "signin" | "signup";
  invite?: { token: string; email: string } | null;
  badInvite?: boolean;
}) {
  if (mode === "signup") {
    return (
      <AuthShell>
        <div className="card p-8">
          {invite ? (
            <>
              <h1 className="text-3xl font-bold tracking-tight">You&apos;re invited</h1>
              <p className="mt-1.5 text-sm text-muted">Set a password to create your Post Train account.</p>
              <div className="mt-6 flex flex-col gap-3">
                <GoogleButton />
                <AuthForm invite={invite} />
              </div>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-bold tracking-tight">Post Train is invite only</h1>
              <p className="mt-1.5 text-sm text-muted">
                {badInvite
                  ? "This invite link has already been used or was turned off. If you already made your account, log in."
                  : "We're in closed beta. If you were invited, open the link in your invite email to create your account."}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href="/signin" className="btn-primary">Log in</Link>
                <Link href="/contact" className="btn-subtle">Contact us</Link>
              </div>
            </>
          )}
        </div>
        {invite && (
          <p className="mt-5 text-center text-sm text-muted">
            Already have an account?{" "}
            <Link href="/signin" className="font-semibold text-primary-deep">
              Log in
            </Link>
          </p>
        )}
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
            <GoogleButton />
            <AuthForm />
          </div>
        </div>
      </div>
      <p className="mt-5 text-center text-sm text-muted">
        Post Train is in closed beta. New accounts need an invite.
      </p>
    </AuthShell>
  );
}
