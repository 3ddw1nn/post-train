import Link from "next/link";
import { platform as platformOf } from "@/lib/platforms";
import { AccountAvatar } from "./platform-icon";
import { FormatTiles } from "./format-tiles";
import { Icon } from "./icons";
import { PostArt } from "./post-art";

type Account = { id: number; username: string; platform: string; avatar_url: string | null; status?: string; login_ends?: string | null };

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

const sectionTitle = "text-lg font-bold";

export function HomeView({ greeting, name, accounts, upcoming, drafts, week, postedThisWeek, weeklyGoal }: HomeData) {
  const next = upcoming[0];
  const left = weeklyGoal - postedThisWeek;
  const stale = accounts.filter((a) => a.status === "needs_reauth");
  const ending = accounts.filter((a) => a.login_ends);

  return (
    <div className="fade-up flex flex-col gap-10">
      <header>
        <h1 className="text-3xl font-bold sm:text-4xl">
          {greeting}, {name}
        </h1>
        <p className="mt-1.5 text-muted">
          {upcoming.length ? upcoming.length === 1 ? "Your next post is lined up." : `Your next ${upcoming.length} posts are lined up.` : "Nothing is scheduled yet."}
        </p>
      </header>

      {stale.length > 0 && (
        <p className="-mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-warning-bg px-4 py-3 text-sm text-warning-ink">
          <Icon name="warningTriangle" size={16} />
          {stale.map((a) => `@${a.username} on ${platformOf(a.platform)?.name}`).join(", ")}{" "}
          {stale.length === 1 ? "needs" : "need"} reconnecting before it can post.
          <Link href="/dashboard/connections" className="font-bold underline underline-offset-2">Reconnect</Link>
        </p>
      )}

      {ending.length > 0 && (
        <p className="-mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-warning-bg px-4 py-3 text-sm text-warning-ink">
          <Icon name="clock" size={16} />
          {ending.map((a) => `Your ${platformOf(a.platform)?.name} login ends ${a.login_ends}.`).join(" ")} Reconnect before then so
          your posts keep going out.
          <Link href="/dashboard/connections" className="font-bold underline underline-offset-2">Reconnect</Link>
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        {next ? (
          <section aria-labelledby="up-next" className="flex gap-5 rounded-3xl bg-page p-4 sm:gap-7 sm:p-5">
            <span className="relative block aspect-[4/5] w-2/5 shrink-0 self-start overflow-hidden lg:aspect-auto lg:self-stretch lg:[&>*]:absolute lg:[&>*]:inset-0 rounded-2xl sm:w-[46%]">
              <PostArt thumb={next.thumb} caption={next.caption} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col py-1">
              <h2 id="up-next" className="text-sm font-semibold text-muted">Up next</h2>
              <p className="mt-1 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                {next.day}
                <br />
                {next.time}
              </p>
              <p className="mt-3 line-clamp-4 text-sm text-muted">{next.caption || "No caption yet"}</p>
              <div className="mt-auto pt-4">
                <span className="flex -space-x-1.5">
                  {next.accounts.slice(0, 6).map((a) => (
                    <span key={a.id} title={`@${a.username} · ${platformOf(a.platform)?.name}`}>
                      <AccountAvatar username={a.username} platformId={a.platform} avatarUrl={a.avatar_url} size={30} />
                    </span>
                  ))}
                </span>
                <Link href={`/dashboard/create/${next.id}`} className="btn-dark mt-4">Open post</Link>
              </div>
            </div>
          </section>
        ) : (
          <section className="flex flex-col justify-end rounded-3xl bg-page p-6 sm:p-8">
            <h2 className="text-3xl font-bold">Your lineup is empty</h2>
            <p className="mt-2 max-w-md text-muted">
              Pick a format to make your next post, or set weekly times and new posts take the next free one.
            </p>
            <Link href="/dashboard/settings/queue" className="btn-subtle mt-6 self-start">Set weekly times</Link>
          </section>
        )}
        <section aria-labelledby="make">
          <h2 id="make" className="sr-only">Make something new</h2>
          <FormatTiles square />
        </section>
      </div>

      {next && (
        <section aria-labelledby="next-out">
          <div className="flex items-baseline justify-between">
            <h2 id="next-out" className={sectionTitle}>After that</h2>
            <Link href="/dashboard/posts/calendar" className="text-sm font-semibold text-muted hover:text-ink">
              Open calendar
            </Link>
          </div>
          <ol className="-mx-4 mt-4 flex gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-5 md:px-0">
            {upcoming.slice(1).map((p, i) => (
              <li key={p.id} className="w-44 shrink-0 md:w-auto">
                <Link href={`/dashboard/create/${p.id}`} className="group block">
                  <span className="relative block aspect-[3/4] overflow-hidden rounded-2xl">
                    <PostArt thumb={p.thumb} caption={p.caption} tone={i + 1} />
                    <span className="absolute left-2 top-2 rounded-full bg-white px-2.5 py-1 text-xs font-bold tabular-nums text-[#141414]">
                      {p.time}
                    </span>
                  </span>
                  <span className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold">{p.day}</span>
                    <span className="flex -space-x-1.5">
                      {p.accounts.slice(0, 4).map((a) => (
                        <span key={a.id} title={`@${a.username} · ${platformOf(a.platform)?.name}`}>
                          <AccountAvatar username={a.username} platformId={a.platform} avatarUrl={a.avatar_url} size={22} />
                        </span>
                      ))}
                    </span>
                  </span>
                  {p.thumb && <span className="mt-0.5 line-clamp-2 text-sm text-muted group-hover:text-ink">{p.caption || "No caption yet"}</span>}
                </Link>
              </li>
            ))}
            {upcoming.length < 5 && (
              <li className="w-44 shrink-0 md:w-auto">
                <Link
                  href="/dashboard/create"
                  className="flex aspect-[3/4] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-sm font-bold text-muted transition-colors hover:border-ink/40 hover:text-ink"
                >
                  <Icon name="plus" size={20} />
                  Add a post
                </Link>
              </li>
            )}
          </ol>
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="this-week" className="card p-5">
          <div className="flex items-baseline justify-between">
            <h2 id="this-week" className={sectionTitle}>This week</h2>
            {weeklyGoal > 0 && (
              <Link href="/dashboard/settings" className="text-sm font-semibold text-muted hover:text-ink">Change goal</Link>
            )}
          </div>
          {weeklyGoal > 0 && (
            <p className="mt-1 text-sm text-muted">
              {postedThisWeek} of {weeklyGoal} posted. {left > 0 ? `${left} more to hit your goal.` : "Goal hit."}
            </p>
          )}
          <ol className="mt-5 grid grid-cols-7 gap-1.5">
            {week.map((d) => (
              <li key={d.date}>
                <Link
                  href={`/dashboard/posts/calendar?view=week&date=${d.date}`}
                  aria-label={`${d.label} ${d.day}, ${d.posts} ${d.posts === 1 ? "post" : "posts"}`}
                  aria-current={d.isToday ? "date" : undefined}
                  className="flex flex-col items-center gap-1.5 text-xs text-muted"
                >
                  <span className={d.isToday ? "font-bold text-ink" : ""}>{d.label}</span>
                  <span
                    className={`flex aspect-square w-full items-center justify-center rounded-xl text-base font-bold tabular-nums transition-colors ${
                      d.posts ? "bg-block-pink text-[#141414]" : "bg-page hover:bg-raised"
                    } ${d.isToday ? "ring-2 ring-ink" : ""}`}
                  >
                    {d.posts || ""}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="drafts" className="card p-5">
          <div className="flex items-baseline justify-between">
            <h2 id="drafts" className={sectionTitle}>Drafts</h2>
            <Link href="/dashboard/posts?status=draft" className="text-sm font-semibold text-muted hover:text-ink">All drafts</Link>
          </div>
          {drafts.length > 0 ? (
            <ul className="mt-3 divide-y divide-line">
              {drafts.map((d) => (
                <li key={d.id}>
                  <Link href={`/dashboard/create/${d.id}`} className="flex items-center gap-3 py-3 text-sm hover:text-primary-deep">
                    <Icon name={d.type === "text" ? "type" : d.type === "image" ? "image" : "video"} size={16} className="shrink-0 text-muted" />
                    <span className="truncate">{d.caption || "Untitled draft"}</span>
                    <Icon name="chevronRight" size={15} className="ml-auto shrink-0 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">Nothing half-finished. Save a post without a time and it waits here.</p>
          )}
        </section>
      </div>
    </div>
  );
}
