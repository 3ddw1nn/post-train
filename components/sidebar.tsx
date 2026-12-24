"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo, LogoMark } from "./logo";
import { Icon } from "./icons";
import { AccountAvatar } from "./platform-icon";
import { platform as platformOf } from "@/lib/platforms";
import { ActionButton, Dropdown, FormDialog } from "./interactive";
import { UserFooter } from "./avatar-menu";
import { DevModeButton } from "./dev-mode-button";
import { Notifications } from "./notifications";

type WorkspaceLite = { id: string; name: string };
type AccountLite = { id: number; platform: string; username: string; avatar_url: string | null; status: string };

type NavItem = {
  label: string;
  href: string;
  icon: string;
  /** Active only on this exact path, not on everything below it. */
  exact?: boolean;
  exclude?: string[];
};

const MAIN: NavItem[] = [
  { label: "Home", href: "/dashboard", icon: "home", exact: true },
  { label: "Calendar", href: "/dashboard/posts/calendar", icon: "calendar" },
  { label: "Posts", href: "/dashboard/posts", icon: "list", exclude: ["/dashboard/posts/calendar"] },
  { label: "Studio", href: "/dashboard/content-studio", icon: "sparkles" },
  { label: "Library", href: "/dashboard/library", icon: "folder" },
  { label: "Analytics", href: "/dashboard/analytics", icon: "chart" },
];
const CHANNELS: NavItem = { label: "Channels", href: "/dashboard/connections", icon: "link" };
const MORE: NavItem[] = [
  { label: "Batch Scheduler", href: "/dashboard/batch-scheduler", icon: "stack" },
  { label: "Tools", href: "/dashboard/tools", icon: "wrench" },
  { label: "API Keys", href: "/dashboard/api-keys", icon: "key" },
  { label: "AI Image Keys", href: "/dashboard/ai-image-keys", icon: "image" },
  // Billing, usage, plans, queue and workspace are tabs inside Settings.
  { label: "Settings", href: "/dashboard/settings", icon: "gear" },
];

/** The thumb-reach bar on phones. Create sits in the middle; "Menu" opens the drawer. */
const MOBILE_TABS: NavItem[] = [
  { label: "Home", href: "/dashboard", icon: "home", exact: true },
  { label: "Calendar", href: "/dashboard/posts/calendar", icon: "calendar" },
  { label: "Studio", href: "/dashboard/content-studio", icon: "sparkles" },
];

function isActive(item: NavItem, path: string): boolean {
  if (item.exclude?.some((e) => path === e || path.startsWith(e + "/"))) return false;
  return path === item.href || (!item.exact && path.startsWith(item.href + "/"));
}

function FeedbackItem() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <>
      <button type="button" className="nav-item w-full" onClick={() => setOpen(true)}>
        <Icon name="megaphone" size={18} /> Share feedback
      </button>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setOpen(false)}
        >
          <div className="card w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
            {sent ? (
              <p className="py-6 text-center text-sm font-semibold">
                Thanks — we read every note. 
              </p>
            ) : (
              <>
                <p className="font-bold">Share feedback</p>
                <textarea
                  className="input mt-3 h-28 resize-none"
                  placeholder="What should we improve?"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <div className="mt-3 flex justify-end gap-2">
                  <button className="btn-subtle" onClick={() => setOpen(false)}>
                    Cancel
                  </button>
                  <button
                    className="btn-primary"
                    disabled={!text.trim()}
                    onClick={async () => {
                      await fetch("/api/app/feedback", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ body: text }),
                      });
                      setSent(true);
                      setTimeout(() => setOpen(false), 1200);
                    }}
                  >
                    Send
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function WorkspaceSwitcher({
  workspaces,
  currentId,
}: {
  workspaces: WorkspaceLite[];
  currentId: string;
}) {
  const router = useRouter();
  const [managing, setManaging] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const current = workspaces.find((w) => w.id === currentId) ?? workspaces[0];

  async function switchTo(id: string) {
    await fetch("/api/workspaces/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  async function createWs(name: string) {
    setCreateError(null);
    const res = await fetch("/api/workspaces", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setCreateError(data?.error?.message ?? "Could not create workspace.");
      return;
    }
    setCreating(false);
    await switchTo(data.id);
  }

  return (
    <>
      <Dropdown
        width={230}
        trigger={
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-left text-[13px] font-semibold hover:bg-raised"
          >
            <span className="hidden max-w-[130px] truncate sm:inline">{current?.name}</span>
            <Icon name="chevronsUpDown" size={12} className="text-muted" />
          </button>
        }
      >
        {workspaces.map((w) => (
          <button
            key={w.id}
            type="button"
            className="flex w-full items-center justify-between px-3 py-2 text-sm font-medium hover:bg-raised"
            onClick={() => switchTo(w.id)}
          >
            <span className="truncate">{w.name}</span>
            {w.id === currentId && <Icon name="check" size={14} className="text-primary-deep" />}
          </button>
        ))}
        <div className="my-1 h-px bg-line" />
        <button
          type="button"
          className="flex w-full items-center gap-2 px-3 py-2 text-sm font-medium hover:bg-raised"
          onClick={() => setManaging(true)}
        >
          <Icon name="gear" size={14} /> Manage Workspaces
        </button>
        <button
          type="button"
          className="flex w-full items-center gap-2 px-3 py-2 text-sm font-medium hover:bg-raised"
          onClick={() => setCreating(true)}
        >
          <Icon name="plus" size={14} /> New Workspace
        </button>
      </Dropdown>

      {creating && (
        <FormDialog
          title="New workspace"
          message="Name the workspace you want to switch into."
          fields={[{ name: "name", label: "Workspace name", required: true }]}
          confirmLabel="Create workspace"
          error={createError}
          onCancel={() => setCreating(false)}
          onSubmit={(values) => createWs(values.name)}
        />
      )}

      {managing && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setManaging(false)}
        >
          <div className="card w-full max-w-md p-5" onClick={(e) => e.stopPropagation()}>
            <p className="font-bold">Manage workspaces</p>
            <div className="mt-3 flex flex-col gap-2">
              {workspaces.map((w) => (
                <ManageRow key={w.id} ws={w} isCurrent={w.id === currentId} />
              ))}
            </div>
            <div className="mt-4 flex justify-between">
              <button className="btn-subtle" onClick={() => setCreating(true)}>
                <Icon name="plus" size={14} /> New Workspace
              </button>
              <button className="btn-dark" onClick={() => setManaging(false)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ManageRow({ ws, isCurrent }: { ws: WorkspaceLite; isCurrent: boolean }) {
  const router = useRouter();
  const [name, setName] = useState(ws.name);
  return (
    <div className="flex items-center gap-2">
      <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
      <button
        className="btn-subtle shrink-0"
        disabled={name.trim() === ws.name || !name.trim()}
        onClick={async () => {
          await fetch(`/api/workspaces/${ws.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name }),
          });
          router.refresh();
        }}
      >
        Save
      </button>
      <ActionButton
        endpoint={`/api/workspaces/${ws.id}`}
        method="DELETE"
        className="btn-subtle shrink-0 !text-danger"
        confirmText={`Delete workspace “${ws.name}”?`}
        title={isCurrent ? "Switch away before deleting" : "Delete workspace"}
        disabled={isCurrent}
      >
        <Icon name="trash" size={14} />
      </ActionButton>
    </div>
  );
}

export function Sidebar({
  displayName,
  planLabel,
  workspaces,
  currentWorkspaceId,
  accounts,
  isStaff,
  showDevMode,
}: {
  displayName: string;
  planLabel: string | null;
  workspaces: WorkspaceLite[];
  currentWorkspaceId: string;
  accounts: AccountLite[];
  isStaff?: boolean;
  showDevMode?: boolean;
}) {
  const path = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [optimisticPath, setOptimisticPath] = useState<string | null>(null);
  const activePath = optimisticPath ?? path;
  const [railCompact, setRailCompact] = useState(false);

  useEffect(() => {
    setOptimisticPath(null);
  }, [path]);

  useEffect(() => {
    try {
      setRailCompact(localStorage.getItem("pt_sidebar_compact") === "true");
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--pt-sidebar-width",
      railCompact ? "72px" : "232px"
    );
    try {
      localStorage.setItem("pt_sidebar_compact", String(railCompact));
    } catch {}
  }, [railCompact]);

  function primeRoute(href: string) {
    router.prefetch(href);
  }

  function handleNavIntent(href: string) {
    setOptimisticPath(href);
    setDrawerOpen(false);
    primeRoute(href);
  }

  function handleNavPress(href: string) {
    setOptimisticPath(href);
    primeRoute(href);
  }

  const linkProps = (href: string) => ({
    href,
    onMouseEnter: () => primeRoute(href),
    onFocus: () => primeRoute(href),
    onTouchStart: () => primeRoute(href),
    onPointerDown: () => handleNavPress(href),
    onClick: () => handleNavIntent(href),
  });

  const showCompactRail = railCompact && !drawerOpen;
  const navGroup = (items: NavItem[]) => (
    <div className={`flex flex-col gap-0.5 ${showCompactRail ? "items-center" : ""}`}>
      {items.map((item) => (
        <Link
          key={item.label}
          {...linkProps(item.href)}
          title={showCompactRail ? item.label : undefined}
          aria-label={showCompactRail ? item.label : undefined}
          aria-current={isActive(item, activePath) ? "page" : undefined}
          className={`nav-item ${showCompactRail ? "h-10 w-10 justify-center !p-0" : ""}`}
          data-active={isActive(item, activePath)}
        >
          <Icon name={item.icon} size={17} />
          {!showCompactRail && <span className="flex-1">{item.label}</span>}
        </Link>
      ))}
    </div>
  );
  const railNav = (
    <nav
      aria-label="Main"
      className={`flex h-full flex-col overflow-y-auto ${
        showCompactRail ? "items-center gap-4 px-2.5 py-4" : "gap-5 px-3 py-4"
      }`}
    >
      <div
        className={`flex w-full items-center ${
          showCompactRail ? "flex-col justify-center gap-3" : "justify-between"
        }`}
      >
        <Link href="/" onClick={() => setDrawerOpen(false)} aria-label="Post Train home" className="px-1">
          {showCompactRail ? <LogoMark size={20} /> : <Logo size={22} />}
        </Link>
        {!drawerOpen && (
          <button
            type="button"
            aria-label={showCompactRail ? "Expand sidebar" : "Collapse sidebar"}
            title={showCompactRail ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-raised hover:text-ink lg:flex"
            onClick={() => setRailCompact((v) => !v)}
          >
            <Icon name="sidebarPanel" size={17} />
          </button>
        )}
      </div>
      <Link
        {...linkProps("/dashboard/create")}
        className={`btn-primary shrink-0 ${showCompactRail ? "h-11 w-11 !p-0" : "w-full !py-2.5"}`}
        title="Create post"
        aria-label="Create post"
      >
        <Icon name="plus" size={showCompactRail ? 20 : 17} strokeWidth={2.5} />
        {!showCompactRail && "Create post"}
      </Link>
      {navGroup(MAIN)}
      {showCompactRail ? (
        navGroup([CHANNELS])
      ) : (
        <div className="flex flex-col gap-0.5">
          <Link
            {...linkProps(CHANNELS.href)}
            aria-current={isActive(CHANNELS, activePath) ? "page" : undefined}
            data-active={isActive(CHANNELS, activePath)}
            className="nav-item justify-between"
          >
            {CHANNELS.label}
            <Icon name="plus" size={15} />
          </Link>
          {accounts.slice(0, 8).map((a) => (
            <Link
              key={a.id}
              {...linkProps(a.status === "needs_reauth" ? CHANNELS.href : `/dashboard/posts?platform=${a.platform}`)}
              title={`@${a.username} on ${platformOf(a.platform)?.name}`}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm text-muted hover:bg-raised hover:text-ink"
            >
              <AccountAvatar username={a.username} platformId={a.platform} avatarUrl={a.avatar_url} size={24} />
              <span className="min-w-0 flex-1 truncate">{a.username}</span>
              {a.status === "needs_reauth" && <span className="pill bg-warning-bg text-warning-ink">Reconnect</span>}
            </Link>
          ))}
          {accounts.length > 8 && (
            <Link {...linkProps(CHANNELS.href)} className="px-2.5 py-1 text-xs text-muted hover:text-ink">
              {accounts.length - 8} more
            </Link>
          )}
        </div>
      )}
      {navGroup(MORE)}
      {!showCompactRail && (
        <div className="mt-auto flex flex-col gap-0.5 border-t border-line pt-4">
          <FeedbackItem />
          <Link href="/growth-playbook" className="nav-item" target="_blank">
            <Icon name="book" size={18} /> Playbook
          </Link>
          <Link href="/affiliates" className="nav-item" target="_blank">
            <Icon name="gift" size={18} /> Referral discounts
          </Link>
          <Link href="/contact" className="nav-item" target="_blank">
            <Icon name="mail" size={18} /> Contact us
          </Link>
        </div>
      )}
    </nav>
  );

  const tabClass =
    "flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted data-[active=true]:font-bold data-[active=true]:text-ink";

  return (
    <>
      {/* Sidebar: full height, front layer — brand + nav live here */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden bg-page transition-[width] duration-200 lg:block ${
          railCompact ? "w-[72px]" : "w-[232px]"
        }`}
      >
        {railNav}
      </aside>

      {/* Content-area bar: starts beside the sidebar (behind it, not over it) — workspace + account only */}
      <header className="fixed left-0 right-0 top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-surface px-4 lg:absolute lg:left-[var(--pt-sidebar-width,232px)] lg:right-2 lg:top-2 lg:h-12 lg:rounded-t-2xl lg:border lg:border-line">
        <Link href="/dashboard" className="shrink-0 lg:hidden" aria-label="Post Train home">
          <LogoMark size={20} />
        </Link>
        <WorkspaceSwitcher workspaces={workspaces} currentId={currentWorkspaceId} />
        {showDevMode && <DevModeButton />}
        <div className="ml-auto flex items-center gap-2">
          <Notifications />
          <UserFooter name={displayName} planLabel={planLabel} isStaff={isStaff} />
        </div>
      </header>

      {/* Phones: thumb-reach tab bar */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex h-[calc(4rem+env(safe-area-inset-bottom))] items-stretch border-t border-line bg-surface px-2 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {MOBILE_TABS.slice(0, 2).map((item) => (
          <Link key={item.label} {...linkProps(item.href)} className={tabClass} data-active={isActive(item, activePath)}>
            <Icon name={item.icon} size={21} /> {item.label}
          </Link>
        ))}
        <Link {...linkProps("/dashboard/create")} aria-label="Create post" className="flex flex-1 items-center justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-contrast">
            <Icon name="plus" size={24} strokeWidth={2.5} />
          </span>
        </Link>
        {MOBILE_TABS.slice(2).map((item) => (
          <Link key={item.label} {...linkProps(item.href)} className={tabClass} data-active={isActive(item, activePath)}>
            <Icon name={item.icon} size={21} /> {item.label}
          </Link>
        ))}
        <button type="button" className={tabClass} aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)}>
          <Icon name="list" size={21} /> Menu
        </button>
      </nav>

      {/* Mobile drawer: same nav content as the desktop sidebar */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[280px] bg-page shadow-2xl fade-up">
            <button
              type="button"
              aria-label="Close menu"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-ink"
              onClick={() => setDrawerOpen(false)}
            >
              <Icon name="x" size={18} />
            </button>
            {railNav}
          </aside>
        </div>
      )}
    </>
  );
}
