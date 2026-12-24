import { AccountAvatar } from "./platform-icon";
import { platform, connectHref, type PlatformId } from "@/lib/platforms";
import type { SocialAccountRow } from "@/lib/posts";
import { ActionButton, Dropdown } from "./interactive";
import { Icon } from "./icons";

export function ConnectedAccountCard({
  account,
  returnTo,
}: {
  account: Pick<SocialAccountRow, "id" | "platform" | "username" | "status" | "avatar_url" | "login_ends">;
  returnTo: string;
}) {
  const p = platform(account.platform);
  const stale = account.status === "needs_reauth";
  const reconnectHref = connectHref(account.platform as PlatformId, { returnTo, reconnect: account.id });
  return (
    <div className={`card flex items-center gap-4 p-4 ${stale ? "!border-warning-ink/30 bg-warning-bg" : ""}`}>
      <AccountAvatar
        username={account.username}
        platformId={account.platform}
        avatarUrl={account.avatar_url}
        size={56}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{account.username}</p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-muted">
          {!stale && (
            <span className={`h-2 w-2 shrink-0 rounded-full ${account.login_ends ? "bg-amber-500" : "bg-emerald-500"}`} aria-hidden />
          )}
          {p?.name}
          <span className="sr-only">{stale ? "needs reconnecting" : "connected"}</span>
        </p>
        {stale && <p className="text-xs font-semibold text-warning-ink">Login ran out. Posts will fail.</p>}
        {account.login_ends && <p className="text-xs font-semibold text-warning-ink">Ends {account.login_ends}</p>}
      </div>
      {(stale || account.login_ends) && (
        <a href={reconnectHref} className="btn-warning !px-3 !py-1.5 text-xs">
          Reconnect
        </a>
      )}
      <Dropdown
        align="right"
        width={200}
        trigger={
          <button type="button" aria-label="Account actions" className="btn-subtle !px-2 !py-1.5">
            <Icon name="dots" size={16} strokeWidth={2.5} />
          </button>
        }
      >
        <a
          href={reconnectHref}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium hover:bg-raised"
        >
          <Icon name="refresh" size={14} /> Reconnect
        </a>
        <ActionButton
          endpoint={`/api/connections/${account.id}`}
          method="DELETE"
          confirmText={`Remove @${account.username}? Scheduled posts to this account will fail at publish time.`}
          className="flex w-full items-center gap-2 px-3 py-2 text-sm font-medium text-danger hover:bg-red-400/10"
        >
          <Icon name="trash" size={14} /> Remove
        </ActionButton>
        <p className="border-t border-line px-3 py-2 text-xs text-muted">
          Account ID <code className="select-all font-mono text-ink">{account.id}</code>
        </p>
      </Dropdown>
    </div>
  );
}
