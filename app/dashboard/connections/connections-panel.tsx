import { PLATFORMS, connectHref, CONNECT_ERRORS, type Platform } from "@/lib/platforms";
import { ConnectedAccountCard } from "@/components/connected-account-card";
import { Icon } from "@/components/icons";
import { Dropdown } from "@/components/interactive";
import { PlatformIcon } from "@/components/platform-icon";
import type { SocialAccountRow } from "@/lib/posts";

type Account = Pick<SocialAccountRow, "id" | "platform" | "username" | "status" | "avatar_url" | "login_ends">;

const RETURN_TO = "/dashboard/connections";
const tile =
  "flex min-h-[4.5rem] w-full items-center gap-3 rounded-2xl bg-page p-4 text-left font-bold transition-colors hover:bg-raised";

function TileBody({ platform, count }: { platform: Platform; count: number }) {
  return (
    <>
      <PlatformIcon id={platform.id} size={26} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm">{platform.name}</span>
        {count > 0 && <span className="block text-xs font-medium text-muted">{count} connected</span>}
      </span>
      <Icon name="plus" size={16} className="shrink-0 text-muted" />
    </>
  );
}

export function ConnectionsPanel({
  accounts,
  used,
  cap,
  error,
}: {
  accounts: Account[];
  used: number;
  cap: number | null;
  error: string | null;
}) {
  const urgency = (a: Account) => (a.status === "needs_reauth" ? 0 : a.login_ends ? 1 : 2);
  const sorted = [...accounts].sort((a, b) => urgency(a) - urgency(b));
  const notes = PLATFORMS.filter((p) => p.note && !accounts.some((a) => a.platform === p.id));

  return (
    <div className="fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Channels</h1>
          <p className="mt-1 text-sm text-muted">The accounts your posts go out to.</p>
        </div>
        <p className="text-sm text-muted">
          <span className="font-bold tabular-nums text-ink">{used}</span>{" "}
          {cap === null ? "connected, no limit" : `of ${cap} connected`}
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-xl bg-red-400/10 px-4 py-3 text-sm font-medium text-red-300">
          {CONNECT_ERRORS[error] ?? "Something went wrong connecting that account. Try again."}
        </p>
      )}

      {sorted.length > 0 ? (
        <section aria-label="Your channels" className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((a) => (
            <ConnectedAccountCard key={a.id} account={a} returnTo={RETURN_TO} />
          ))}
        </section>
      ) : (
        <p className="mt-6 rounded-2xl bg-block-butter p-6 text-lg font-bold text-[#141414]">
          Connect your first channel below, then every post you make can go straight to it.
        </p>
      )}

      <section aria-labelledby="add-channel" className="mt-10">
        <h2 id="add-channel" className="text-lg font-bold">Add a channel</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {PLATFORMS.map((p) => {
            const body = <TileBody platform={p} count={accounts.filter((a) => a.platform === p.id).length} />;
            return (
              <li key={p.id}>
                {p.id === "instagram" ? (
                  <Dropdown
                    width={260}
                    trigger={
                      <button type="button" aria-label="Connect Instagram" className={tile}>
                        {body}
                      </button>
                    }
                  >
                    <a
                      href={connectHref("instagram", { returnTo: RETURN_TO, via: "direct" })}
                      className="flex w-full flex-col px-3 py-2 text-sm font-medium hover:bg-raised"
                    >
                      With your Instagram login
                      <span className="text-xs font-normal text-muted">No Facebook Page needed</span>
                    </a>
                    <a
                      href={connectHref("instagram", { returnTo: RETURN_TO, via: "facebook" })}
                      className="flex w-full flex-col px-3 py-2 text-sm font-medium hover:bg-raised"
                    >
                      Through a Facebook Page
                      <span className="text-xs font-normal text-muted">Your Instagram must be linked to the Page</span>
                    </a>
                  </Dropdown>
                ) : (
                  <a href={connectHref(p.id, { returnTo: RETURN_TO })} aria-label={`Connect ${p.name}`} className={tile}>
                    {body}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-8 flex max-w-3xl flex-col gap-3 text-sm text-muted">
        {notes.map((p) => (
          <p key={p.id}>
            <span className="font-bold text-ink">{p.name}:</span> {p.note}{" "}
            {p.noteLink && (
              <a
                href={p.noteLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary-deep hover:underline"
              >
                {p.noteLink.label}
              </a>
            )}
          </p>
        ))}
        <p>
          Trouble linking something?{" "}
          <a href="mailto:ehleedev@gmail.com" className="font-semibold text-primary-deep hover:underline">
            Get help connecting your accounts
          </a>
        </p>
      </section>
    </div>
  );
}
