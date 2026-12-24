import Link from "next/link";
import { platform as platformOf } from "@/lib/platforms";
import { AccountAvatar } from "./platform-icon";
import { FormatTiles } from "./format-tiles";
import { Icon } from "./icons";

type Account = { id: number; username: string; platform: string; avatar_url: string | null; status?: string };

export type UpcomingPost = {
  id: string;
  caption: string;
  type: string;
  day: string;
  time: string;
  accounts: Account[];
  thumb: { id: string; kind: string } | null;
};

export type HomeData = {
  greeting: string;
  name: string;
  accounts: Account[];
  upcoming: UpcomingPost[];
  drafts: { id: string; caption: string; type: string }[];
  /** Monday-first; `posts` counts published + scheduled. */
  week: { label: string; date: string; day: number; posts: number; isToday: boolean }[];
  postedThisWeek: number;
  weeklyGoal: number;
};

function Thumb({ thumb, type, className }: { thumb: UpcomingPost["thumb"]; type: string; className: string }) {
  const cls = `shrink-0 overflow-hidden rounded-xl bg-stage object-cover ${className}`;
  if (thumb?.kind === "video") return <video src={`/api/media-file/${thumb.id}`} className={cls} muted preload="metadata" />;
  if (thumb?.kind === "image")
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/api/media-file/${thumb.id}`} alt="" className={cls} />;
  const icon = type === "text" ? "type" : type === "image" ? "image" : "video";
  return (
    <span className={`${cls} flex items-center justify-center text-primary-deep`}>
      <Icon name={icon} size={20} />
    </span>
  );
}

function Avatars({ accounts, size = 24 }: { accounts: Account[]; size?: number }) {
  return (
    <span className="flex flex-wrap items-center gap-2">
      {accounts.slice(0, 6).map((a) => (
        <span key={a.id} title={`@${a.username} · ${platformOf(a.platform)?.name}`}>
          <AccountAvatar username={a.username} platformId={a.platform} avatarUrl={a.avatar_url} size={size} />
        </span>
      ))}
      {accounts.length > 6 && <span className="text-xs text-muted">+{accounts.length - 6}</span>}
    </span>
  );
}

export function HomeView({ greeting, name, accounts, upcoming, drafts, week, postedThisWeek, weeklyGoal }: HomeData) {
  const [next, ...later] = upcoming;
  const left = weeklyGoal - postedThisWeek;

  return (
    <div className="fade-up flex flex-col gap-10">
      <header>
        <h1 className="text-3xl font-bold sm:text-4xl">
          {greeting}, {name}
        </h1>
        <p className="mt-1.5 text-muted">
          {next ? `Your next post goes out ${/^To/.test(next.day) ? next.day.toLowerCase() : next.day} at ${next.time}.` : "Nothing is scheduled yet. Pick a format and get one out."}
        </p>
        <ul className="-mx-4 mt-6 flex gap-4 overflow-x-auto px-4 pb-1 pt-1" aria-label="Connected accounts">
          {accounts.map((a) => (
            <li key={a.id} className="w-16 shrink-0 text-center">
              <Link href="/dashboard/connections" className="flex flex-col items-center gap-2" title={platformOf(a.platform)?.name}>
                <span className={`rounded-full border-2 p-0.5 ${a.status === "needs_reauth" ? "border-amber-400" : "border-primary"}`}>
                  <AccountAvatar username={a.username} platformId={a.platform} avatarUrl={a.avatar_url} size={52} />
                </span>
                <span className="w-full truncate text-xs text-muted">
                  {a.status === "needs_reauth" ? "Reconnect" : a.username}
                </span>
              </Link>
            </li>
          ))}
          <li className="w-16 shrink-0 text-center">
            <Link href="/dashboard/connections" className="group flex flex-col items-center gap-2">
              <span className="flex h-[60px] w-[60px] items-center justify-center rounded-full border-2 border-dashed border-line text-muted transition-colors group-hover:border-primary group-hover:text-primary-deep">
                <Icon name="plus" size={20} />
              </span>
              <span className="text-xs text-muted">Add</span>
            </Link>
          </li>
        </ul>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section aria-labelledby="next-out">
          <div className="flex items-baseline justify-between">
            <h2 id="next-out" className="text-xl font-bold">Next out</h2>
            <Link href="/dashboard/posts/calendar" className="text-sm font-semibold text-primary-deep hover:underline">
              Open calendar
            </Link>
          </div>
          {next ? (
            <>
              <Link
                href={`/dashboard/create/${next.id}`}
                className="mt-4 flex gap-5 rounded-[var(--radius-card)] bg-stage p-4 transition-colors hover:bg-primary-soft sm:p-5"
              >
                <Thumb thumb={next.thumb} type={next.type} className="aspect-[9/16] w-24 !bg-page sm:w-32" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-display text-3xl font-bold tabular-nums text-primary sm:text-4xl">{next.time}</span>
                  <span className="text-sm font-semibold text-primary-dark">{next.day}</span>
                  <span className="mt-3 line-clamp-3">{next.caption || "No caption yet"}</span>
                  <span className="mt-auto pt-4"><Avatars accounts={next.accounts} size={28} /></span>
                </span>
              </Link>
              {later.length > 0 && (
                <ol className="mt-2 divide-y divide-line">
                  {later.map((p) => (
                    <li key={p.id}>
                      <Link href={`/dashboard/create/${p.id}`} className="flex items-center gap-4 rounded-xl px-2 py-3 transition-colors hover:bg-surface">
                        <span className="w-20 shrink-0">
                          <span className="block text-sm font-bold tabular-nums">{p.time}</span>
                          <span className="block text-xs text-muted">{p.day}</span>
                        </span>
                        <Thumb thumb={p.thumb} type={p.type} className="h-14 w-10" />
                        <span className="min-w-0 flex-1 truncate text-sm">{p.caption || "No caption yet"}</span>
                        <span className="hidden sm:block"><Avatars accounts={p.accounts} /></span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </>
          ) : (
            <div className="mt-4 rounded-[var(--radius-card)] border border-dashed border-line p-8">
              <p className="font-display text-lg font-bold">Your lineup is empty</p>
              <p className="mt-1 max-w-md text-sm text-muted">
                Schedule a post, or set weekly queue slots and new posts take the next free one.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/dashboard/create" className="btn-primary">Create post</Link>
                <Link href="/dashboard/settings/queue" className="btn-subtle">Set queue slots</Link>
              </div>
            </div>
          )}
        </section>

        <aside className="flex flex-col gap-8">
          <section aria-labelledby="this-week">
            <h2 id="this-week" className="text-xl font-bold">This week</h2>
            <ol className="mt-4 grid grid-cols-7 gap-1">
              {week.map((d) => (
                <li key={d.date}>
                  <Link
                    href={`/dashboard/posts/calendar?view=week&date=${d.date}`}
                    aria-label={`${d.label} ${d.day}, ${d.posts} ${d.posts === 1 ? "post" : "posts"}`}
                    aria-current={d.isToday ? "date" : undefined}
                    className={`flex h-20 flex-col items-center justify-between rounded-xl py-2 text-xs transition-colors ${
                      d.isToday ? "bg-ink text-page" : "bg-surface text-muted hover:bg-raised"
                    }`}
                  >
                    <span>{d.label.charAt(0)}</span>
                    <span className="text-sm font-bold tabular-nums">{d.day}</span>
                    <span className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${d.posts ? "bg-primary text-primary-contrast" : ""}`}>
                      {d.posts || ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
            {weeklyGoal > 0 && (
              <p className="mt-3 text-sm text-muted">
                <span className="font-semibold text-ink">{postedThisWeek} of {weeklyGoal} posted.</span>{" "}
                {left > 0 ? `${left} more to hit your goal.` : "Goal hit."}{" "}
                <Link href="/dashboard/settings" className="text-primary-deep hover:underline">Change goal</Link>
              </p>
            )}
          </section>

          {drafts.length > 0 && (
            <section aria-labelledby="drafts">
              <h2 id="drafts" className="text-xl font-bold">Finish a draft</h2>
              <ul className="mt-3 divide-y divide-line">
                {drafts.map((d) => (
                  <li key={d.id}>
                    <Link href={`/dashboard/create/${d.id}`} className="flex items-center gap-3 rounded-lg px-1 py-2.5 text-sm hover:text-primary-deep">
                      <Icon name={d.type === "text" ? "type" : d.type === "image" ? "image" : "video"} size={16} className="shrink-0 text-muted" />
                      <span className="truncate">{d.caption || "Untitled draft"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      <section aria-labelledby="make">
        <h2 id="make" className="mb-4 text-xl font-bold">Make something new</h2>
        <FormatTiles />
      </section>
    </div>
  );
}
