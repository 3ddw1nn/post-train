import Link from "next/link";
import type { User } from "@/lib/auth";
import { listPosts, relatedToPosts, type PostRow } from "@/lib/posts";
import { formatInTz } from "@/lib/tz";
import { platform as platformOf } from "@/lib/platforms";
import { EmptyState, StatusPill } from "./ui";
import { AccountAvatar } from "./platform-icon";
import { Icon } from "./icons";
import { PostActions } from "./post-actions";
import { PostsListShell } from "./posts-list-shell";
import { PostArt } from "./post-art";

const PAGE_SIZE = 12;

const EMPTY: Record<string, { title: string; subtitle: React.ReactNode }> = {
  all: { title: "No posts", subtitle: "Get started by creating a post" },
  scheduled: { title: "No scheduled posts", subtitle: "Get started by creating a post" },
  posted: { title: "No posts", subtitle: "Get started by creating a post" },
  draft: {
    title: "No draft posts",
    subtitle:
      "Drafts appear when you schedule a post without a time, or when you duplicate a post.",
  },
};

type DestRow = {
  social_account_id: number;
  username: string;
  platform: string;
  avatar_url: string | null;
};
type ResultRow = {
  platform: string;
  success: number;
  share_url: string | null;
  error_message: string | null;
  username: string;
};
type PostQuery = {
  q: string;
  sort: "recent" | "oldest";
  type: string;
  platform: string;
  period: string;
  page: number;
};
type EnrichedPost = {
  post: PostRow;
  dests: DestRow[];
  results: ResultRow[];
  thumb: { id: string; kind: string } | null;
};

export async function PostsListPage({
  user,
  workspaceId,
  filter,
  query,
}: {
  user: User;
  workspaceId: string;
  filter: "all" | "scheduled" | "posted" | "draft";
  query: PostQuery;
}) {
  const { data } = await listPosts([workspaceId], {
    status: filter === "all" ? undefined : filter,
    limit: 1000,
  });

  if (data.length === 0) {
    const e = EMPTY[filter];
    return (
      <EmptyState
        title={e.title}
        subtitle={e.subtitle}
        cta={{ label: "Create Post", href: "/dashboard/create" }}
      />
    );
  }

  // Only a search or platform filter needs every post's accounts and results.
  // Otherwise the joins are loaded for the one page being shown.
  const filtersOnJoins = !!query.q.trim() || query.platform !== "all";
  const searched = applyPostFilters(
    filtersOnJoins ? await enrichPosts(data) : data.map((post) => ({ post, dests: [], results: [], thumb: null })),
    query
  );
  const timeBuckets = timeBucketOptions(searched.beforePeriod, query.period);
  const pageCount = Math.max(1, Math.ceil(searched.posts.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number.isFinite(query.page) ? query.page : 1), pageCount);
  const pageRows = searched.posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const pagePosts = filtersOnJoins ? pageRows : await enrichPosts(pageRows.map(({ post }) => post));
  const groups = groupByMonth(pagePosts);

  if (searched.posts.length === 0) {
    return (
      <>
        <TimeBucketTabs buckets={timeBuckets} active={query.period} filter={filter} query={query} />
        <EmptyState
          icon="filter"
          title="No posts match those filters"
          subtitle="Try a different search, type, platform, or time range."
        />
      </>
    );
  }

  return (
    <PostsListShell>
      <TimeBucketTabs buckets={timeBuckets} active={query.period} filter={filter} query={query} />
      {groups.map((group) => (
        <section key={group.key}>
          <h2 className="text-lg font-bold">{group.label}</h2>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 xl:grid-cols-4">
            {group.items.map(({ post, dests, results, thumb }, i) => (
              <PostCard key={post.id} post={post} dests={dests} results={results} thumb={thumb} user={user} tone={i} />
            ))}
          </div>
        </section>
      ))}
      <PostsPagination page={page} pageCount={pageCount} total={searched.posts.length} filter={filter} query={query} />
    </PostsListShell>
  );
}

async function enrichPosts(posts: PostRow[]): Promise<EnrichedPost[]> {
  const { destinations, results, links, accounts, media } = await relatedToPosts(posts.map((p) => p.id));
  const accountById = new Map(accounts.map((a) => [a.id, a]));
  const mediaById = new Map(media.map((m) => [m.id, m]));
  const destsByPost = Map.groupBy(destinations, (d) => d.post_id);
  const resultsByPost = Map.groupBy(results, (r) => r.post_id);
  const linksByPost = Map.groupBy(links, (l) => l.post_id);
  return posts.map((post) => {
    const firstLink = (linksByPost.get(post.id) ?? []).sort((a, b) => a.sort_order - b.sort_order)[0];
    return {
      post,
      dests: (destsByPost.get(post.id) ?? []).flatMap((d) => {
        const account = accountById.get(d.social_account_id);
        return account
          ? [{
              social_account_id: d.social_account_id,
              username: account.username,
              platform: account.platform,
              avatar_url: account.avatar_url,
            }]
          : [];
      }),
      results:
        post.status === "posted" || post.status === "failed"
          ? (resultsByPost.get(post.id) ?? []).map((r) => ({
              platform: r.platform,
              success: r.success,
              share_url: r.share_url,
              error_message: r.error_message,
              username: accountById.get(r.social_account_id)?.username ?? "",
            }))
          : [],
      thumb: (firstLink && mediaById.get(firstLink.media_id)) ?? null,
    };
  });
}

function applyPostFilters(posts: EnrichedPost[], query: PostQuery) {
  const q = query.q.trim().toLowerCase();
  const beforePeriod = posts
    .filter(({ post }) => query.type === "all" || post.type === query.type)
    .filter(({ dests }) => query.platform === "all" || dests.some((d) => d.platform === query.platform))
    .filter(({ post, dests, results }) => {
      if (!q) return true;
      const haystack = [
        post.caption,
        post.status,
        post.type,
        ...dests.flatMap((d) => [d.username, d.platform, platformOf(d.platform)?.name ?? ""]),
        ...results.flatMap((r) => [r.username, r.platform, r.error_message ?? ""]),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

  const postsInPeriod = beforePeriod.filter(({ post }) => {
    if (!query.period || query.period === "all") return true;
    const date = postDate(post);
    if (query.period.startsWith("month:")) {
      return monthKey(date) === query.period.slice("month:".length);
    }
    if (query.period.startsWith("year:")) {
      return String(date.getFullYear()) === query.period.slice("year:".length);
    }
    return true;
  });

  const postsSorted = postsInPeriod.sort((a, b) => {
    const diff = postDate(a.post).getTime() - postDate(b.post).getTime();
    return query.sort === "oldest" ? diff : -diff;
  });

  return { beforePeriod, posts: postsSorted };
}

function postDate(post: PostRow) {
  return new Date(post.posted_at ?? post.scheduled_at ?? post.created_at);
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(date: Date) {
  const now = new Date();
  const thisMonth = monthKey(now);
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const key = monthKey(date);
  if (key === thisMonth) return "This month";
  if (key === monthKey(lastMonthDate)) return "Last month";
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

function groupByMonth(posts: EnrichedPost[]) {
  const map = new Map<string, { key: string; label: string; items: EnrichedPost[] }>();
  for (const item of posts) {
    const date = postDate(item.post);
    const key = monthKey(date);
    if (!map.has(key)) map.set(key, { key, label: monthLabel(date), items: [] });
    map.get(key)!.items.push(item);
  }
  return Array.from(map.values());
}

function timeBucketOptions(posts: EnrichedPost[], active: string) {
  const monthMap = new Map<string, Date>();
  const yearMap = new Map<string, Date>();
  for (const { post } of posts) {
    const date = postDate(post);
    monthMap.set(monthKey(date), new Date(date.getFullYear(), date.getMonth(), 1));
    yearMap.set(String(date.getFullYear()), new Date(date.getFullYear(), 0, 1));
  }
  const months = Array.from(monthMap.entries())
    .sort((a, b) => b[1].getTime() - a[1].getTime())
    .map(([key, date]) => ({ key: `month:${key}`, label: monthLabel(date) }));
  const years = Array.from(yearMap.entries())
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([key]) => ({ key: `year:${key}`, label: key }));
  const buckets = [{ key: "all", label: "All time" }, ...months, ...years];
  return active === "all" || buckets.some((bucket) => bucket.key === active)
    ? buckets
    : [{ key: active, label: "Selected range" }, ...buckets];
}

function postsHref(
  filter: "all" | "scheduled" | "posted" | "draft",
  query: PostQuery,
  overrides: Partial<PostQuery>
) {
  const next = { ...query, ...overrides };
  const params = new URLSearchParams();
  if (filter !== "all") params.set("status", filter);
  if (next.q.trim()) params.set("q", next.q.trim());
  if (next.sort === "oldest") params.set("sort", "oldest");
  if (next.type && next.type !== "all") params.set("type", next.type);
  if (next.platform && next.platform !== "all") params.set("platform", next.platform);
  if (next.period && next.period !== "all") params.set("period", next.period);
  if (next.page > 1) params.set("page", String(next.page));
  return `/dashboard/posts${params.toString() ? `?${params}` : ""}`;
}

function TimeBucketTabs({
  buckets,
  active,
  filter,
  query,
}: {
  buckets: { key: string; label: string }[];
  active: string;
  filter: "all" | "scheduled" | "posted" | "draft";
  query: PostQuery;
}) {
  if (buckets.length <= 1) return null;
  return (
    <div className="flex gap-4 overflow-x-auto text-sm">
      {buckets.map((bucket) => (
        <Link
          key={bucket.key}
          href={postsHref(filter, query, { period: bucket.key, page: 1 })}
          aria-current={(active || "all") === bucket.key || undefined}
          className={`whitespace-nowrap py-1 font-semibold transition-colors ${
            (active || "all") === bucket.key
              ? "text-ink underline decoration-2 underline-offset-8"
              : "text-muted hover:text-ink"
          }`}
        >
          {bucket.label}
        </Link>
      ))}
    </div>
  );
}

function PostsPagination({
  page,
  pageCount,
  total,
  filter,
  query,
}: {
  page: number;
  pageCount: number;
  total: number;
  filter: "all" | "scheduled" | "posted" | "draft";
  query: PostQuery;
}) {
  if (pageCount <= 1) return null;
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-semibold text-muted">
        Page {page} of {pageCount} · {total} posts
      </p>
      <div className="flex flex-wrap gap-2">
        <Link
          aria-disabled={page === 1}
          href={postsHref(filter, query, { page: Math.max(1, page - 1) })}
          className={`btn-subtle ${page === 1 ? "pointer-events-none opacity-50" : ""}`}
        >
          <Icon name="chevronLeft" size={14} /> Previous
        </Link>
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
          <Link
            key={n}
            href={postsHref(filter, query, { page: n })}
            className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm font-bold ${
              n === page
                ? "border-primary bg-primary text-primary-contrast"
                : "border-line bg-surface text-muted hover:text-ink"
            }`}
          >
            {n}
          </Link>
        ))}
        <Link
          aria-disabled={page === pageCount}
          href={postsHref(filter, query, { page: Math.min(pageCount, page + 1) })}
          className={`btn-subtle ${page === pageCount ? "pointer-events-none opacity-50" : ""}`}
        >
          Next <Icon name="chevronRight" size={14} />
        </Link>
      </div>
    </div>
  );
}

/** A post the way followers see it: the picture first, details under it. */
function PostCard({
  post,
  dests,
  results,
  thumb,
  user,
  tone,
}: {
  post: PostRow;
  dests: DestRow[];
  results: ResultRow[];
  thumb: { id: string; kind: string } | null;
  user: User;
  tone: number;
}) {
  const when = post.posted_at ?? post.scheduled_at;
  const whenLabel = when
    ? `${formatInTz(when, user.timezone, { month: "short", day: "numeric" })}, ${formatInTz(when, user.timezone, {
        hour: user.pref_24h_time ? "2-digit" : "numeric",
        minute: "2-digit",
        hour12: !user.pref_24h_time,
      })}`
    : "No time set";
  const hasArt = thumb?.kind === "image" || thumb?.kind === "video";
  const worked = results.filter((r) => r.success).length;

  return (
    <article className="min-w-0">
      <Link
        href={`/dashboard/create/${post.id}`}
        aria-label={`Open post: ${post.caption || "no caption"}`}
        className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-page"
      >
        <PostArt thumb={thumb} caption={post.caption} tone={tone} />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-white">
          <StatusPill status={post.is_draft ? "draft" : post.status} />
        </span>
        <span className="pointer-events-none absolute inset-0 rounded-2xl ring-inset ring-ink/60 transition-shadow group-hover:ring-2" />
      </Link>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <p className="min-w-0 truncate text-sm font-bold tabular-nums">{whenLabel}</p>
        <PostActions postId={post.id} caption={post.caption} editable={["draft", "scheduled"].includes(post.status)} />
      </div>
      {hasArt && (
        <p className="mt-0.5 line-clamp-2 text-sm text-muted">{post.caption || "No caption yet"}</p>
      )}
      {dests.length > 0 && (
        <div className="mt-2 flex items-center -space-x-1.5">
          {dests.slice(0, 6).map((d) => (
            <span key={d.social_account_id} title={`@${d.username} · ${platformOf(d.platform)?.name}`}>
              <AccountAvatar username={d.username} platformId={d.platform} avatarUrl={d.avatar_url} size={24} />
            </span>
          ))}
          {dests.length > 6 && <span className="pl-3 text-xs text-muted">+{dests.length - 6}</span>}
        </div>
      )}

      {results.length > 0 && (
        <details className="mt-2 text-sm">
          <summary
            className={`cursor-pointer text-xs font-semibold hover:text-ink ${worked < results.length ? "text-danger" : "text-muted"}`}
          >
            {worked === results.length ? `Live on ${worked} ${worked === 1 ? "platform" : "platforms"}` : `${results.length - worked} of ${results.length} failed`}
          </summary>
          <ul className="mt-2 flex flex-col gap-2">
            {results.map((r, i) => (
              <li key={i} className="flex flex-wrap items-center gap-x-2 text-xs">
                <span className={`h-2 w-2 shrink-0 rounded-full ${r.success ? "bg-emerald-500" : "bg-danger"}`} />
                <span className="font-semibold">{platformOf(r.platform)?.name}</span>
                {r.success && r.share_url ? (
                  <a
                    href={r.share_url}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-auto flex items-center gap-1 font-semibold text-primary-deep hover:underline"
                  >
                    View <Icon name="external" size={11} />
                  </a>
                ) : (
                  <span className="w-full pl-4 text-danger">{r.error_message}</span>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}
