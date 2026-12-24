"use client";

// The Library, in three modes.
//
// Finished = Content Studio output that's been through Finish (see
// app/api/app/studio/finish/route.ts); deliberately NOT the old auto-populated
// "My videos" list that got removed. Drafts = studio_drafts, the state a wizard
// saves as it's edited, before Finish. Uploads = every other stored file.
//
// Uploads exists because getWorkspaceStorageStatus bills *every* media row
// while the first two modes only ever showed Studio output — so the meter above
// filled from files with no representation here, and no way to delete them.
// The three modes together now account for what's actually billed.
//
// Origin is the tab dimension because it changes what an item *is* and what you
// can do with it (post / resume / reuse). Type, platform and studio are only
// narrowing, so they're filter controls — see components/media-filter-bar.tsx.
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./icons";
import { MediaThumb } from "./media";
import { PlatformIcon, PlatformIconRow } from "./platform-icon";
import { MediaFilterBar } from "./media-filter-bar";
import { SERIES } from "./charts";
import { draftRenderStatus, RenderStatusBadge } from "./studio-choose-screen";
import {
  EMPTY_FILTER,
  applyMediaFilter,
  facetCounts,
  platformIdsFor,
  platformsPresent,
  type FacetCounts,
  type MediaFilter,
} from "@/lib/media-filters";
import { formatBytes, relativeTime } from "@/lib/format";
import type { MediaRow, WorkspaceStorageStatus } from "@/lib/media";
import type { StudioDraftRow } from "@/lib/studio-drafts";

/** A stored file that isn't a finished Library item. `in_use` is a join result
 *  against studio_drafts, not a column — a Studio render inside an open draft
 *  is indistinguishable from a raw upload by row alone. */
export type UploadRow = MediaRow & { in_use: boolean };

export type LibraryTemplate = {
  id: string;
  label: string;
  icon: string;
  /** Which Create Post 2 post type this template's output maps to. */
  postType: "video" | "image";
};

function groupByBatch(items: MediaRow[]): MediaRow[][] {
  const groups = new Map<string, MediaRow[]>();
  for (const item of items) {
    const key = item.studio_batch_id || item.id;
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return [...groups.values()];
}

function LibraryCard({ group, template, onRemoved }: { group: MediaRow[]; template?: LibraryTemplate; onRemoved: (ids: string[], freedBytes: number) => void }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const primary = group[0];
  const mediaIds = group.map((m) => m.id).join(",");
  const postType = template?.postType ?? "video";
  const campaignName = primary.studio_campaign_name?.trim() || template?.label || "Finished project";
  const platformIds = primary.studio_platform_ids ?? [];
  const projectBytes = primary.project_size_bytes ?? group.reduce((total, media) => total + Math.max(0, media.size_bytes), 0);

  async function remove() {
    setRemoving(true);
    setRemoveError(null);
    const results = await Promise.all(group.map(async (media) => ({
      media,
      response: await fetch(`/api/app/media/${media.id}?safe=1`, { method: "DELETE" }),
    })));
    const deleted = results.filter((result) => result.response.ok).map((result) => result.media);
    if (deleted.length > 0) {
      onRemoved(deleted.map((media) => media.id), deleted.reduce((sum, media) => sum + media.size_bytes, 0));
    }
    const failed = results.find((result) => !result.response.ok);
    if (failed) {
      const body = await failed.response.json().catch(() => null);
      setRemoveError(body?.error?.message ?? "This file couldn't be deleted.");
      setRemoving(false);
      return;
    }
    setConfirmOpen(false);
    setRemoving(false);
  }

  return (
    <div className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      {/* MediaThumb's `full` mode rounds all four corners of the video/image
          itself — fine standalone, but nested in this card it made the
          bottom corners notch into the card's own background instead of
          sitting flush against the text below. This card's own overflow-hidden
          + rounded-xl already handles the outer corners, so the media
          element itself should be square. */}
      <div className="relative bg-page [&>img]:rounded-none [&>video]:rounded-none">
        <MediaThumb media={primary} size={0} full />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5">
          {template && (
            <span className="flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
              <Icon name={template.icon} size={12} /> {template.label}
            </span>
          )}
          {group.length > 1 && (
            <span className="ml-auto rounded-full bg-black/70 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
              {group.length} slides
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="truncate text-sm font-bold text-ink" title={campaignName}>{campaignName}</p>
          <div className="mt-1 flex min-h-5 items-center gap-2 text-xs font-semibold text-muted">
            <span>Finished {relativeTime(primary.studio_finished_at ?? primary.created_at)}</span>
            <span aria-label={`Project size: ${formatStorage(projectBytes)}`}>· {formatStorage(projectBytes)}</span>
            {platformIds.length > 0 && (
              <span className="flex items-center gap-1.5" aria-label={`Selected platforms: ${platformIds.join(", ")}`}>
                {platformIds.map((id) => <PlatformIcon key={id} id={id} size={14} />)}
              </span>
            )}
          </div>
        </div>
        <div className="mt-auto flex items-center gap-2">
          <Link href={`/dashboard/create/${postType}?media=${mediaIds}`} className="btn-primary flex-1 !py-1.5 text-center text-sm">
            Create post
          </Link>
          {template && (
            <Link
              href={`/dashboard/content-studio/${template.id}`}
              aria-label={`Edit in ${template.label}`}
              title={`Edit in ${template.label}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary-deep"
            >
              <Icon name="pencil" size={14} />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            disabled={removing}
            aria-label="Delete file from Library"
            title="Delete file from Library"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-danger/40 hover:bg-danger/5 hover:text-danger disabled:opacity-50"
          >
            <Icon name="x" size={14} />
          </button>
        </div>
      </div>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setConfirmOpen(false)}
        >
          <div className="card w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
            <p className="text-lg font-extrabold">Delete this file?</p>
            <p className="mt-2 text-sm text-muted">
              This permanently removes &ldquo;{campaignName}&rdquo; and frees its storage. Files used by a post or active draft are protected and won&apos;t be deleted.
            </p>
            {removeError && <p className="mt-3 rounded-lg bg-danger/5 px-3 py-2 text-sm font-semibold text-danger">{removeError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className="btn-subtle" onClick={() => setConfirmOpen(false)}>
                Cancel
              </button>
              <button type="button" className="btn-danger" disabled={removing} onClick={() => void remove()}>
                {removing ? "Deleting…" : "Delete file"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DraftCard({ draft, template, onDeleted }: { draft: StudioDraftRow; template?: LibraryTemplate; onDeleted: (id: string) => void }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const renderStatus = draftRenderStatus(draft);

  async function remove() {
    setDeleting(true);
    await fetch(`/api/app/studio/drafts/${draft.id}`, { method: "DELETE" });
    onDeleted(draft.id);
  }

  return (
    <div className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      <div className="relative h-40 bg-page">
        {draft.cover_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={draft.cover_image_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
              <Icon name={template?.icon ?? "video"} size={26} />
            </span>
          </div>
        )}
        {template && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
            <Icon name={template.icon} size={12} /> {template.label}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="truncate text-sm font-bold text-ink" title={draft.title}>{draft.title}</p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
            {renderStatus && <RenderStatusBadge status={renderStatus} />}
            Updated {relativeTime(draft.updated_at)} · {formatStorage(draft.media_size_bytes ?? 0)}
          </p>
        </div>
        <div className="mt-auto flex items-center gap-2">
          <Link href={`/dashboard/content-studio/${draft.template}`} className="btn-primary flex-1 !py-1.5 text-center text-sm">
            Resume
          </Link>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            aria-label={`Delete draft ${draft.title}`}
            title="Delete draft"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-danger/40 hover:bg-danger/5 hover:text-danger"
          >
            <Icon name="x" size={14} />
          </button>
        </div>
      </div>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setConfirmOpen(false)}
        >
          <div className="card w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
            <p className="text-lg font-extrabold">Delete draft?</p>
            <p className="mt-2 text-sm text-muted">
              &ldquo;{draft.title}&rdquo; will be permanently removed. This can&apos;t be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className="btn-subtle" onClick={() => setConfirmOpen(false)}>
                Cancel
              </button>
              <button type="button" className="btn-danger" disabled={deleting} onClick={() => void remove()}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type ViewMode = "finished" | "drafts" | "uploads";

function formatStorage(bytes: number) {
  const formatted = formatBytes(bytes);
  return formatted === "1.0 GB" ? "1 GB" : formatted;
}

/** One raw file. Deliberately lighter than LibraryCard — an upload has no
 *  campaign, no batch and nothing to resume, so a full card would be mostly
 *  empty chrome. */
function UploadTile({ media, onRemoved }: { media: UploadRow; onRemoved: (id: string, freedBytes: number) => void }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const madeFor = platformIdsFor(media);

  async function remove() {
    setRemoving(true);
    setError(null);
    // ?safe=1 refuses (409) when a post or draft still references the file,
    // which is what makes deleting an "In use" upload non-destructive.
    const res = await fetch(`/api/app/media/${media.id}?safe=1`, { method: "DELETE" });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? "This file couldn't be deleted.");
      setRemoving(false);
      return;
    }
    onRemoved(media.id, media.size_bytes);
    setConfirmOpen(false);
    setRemoving(false);
  }

  return (
    <div className="card group overflow-hidden">
      <div className="relative grid aspect-square place-items-center overflow-hidden bg-black">
        <MediaThumb media={media} size={220} fill />
        {media.in_use && (
          <span className="absolute left-2 top-2 rounded-md bg-surface/90 px-1.5 py-0.5 text-[10px] font-bold text-primary-deep shadow-sm">
            In use
          </span>
        )}
        <span className="absolute bottom-2 left-2 rounded-md bg-black/85 px-1.5 py-1 text-[10px] font-bold uppercase text-white shadow-sm">
          {media.kind}
        </span>
      </div>
      <div className="flex items-start gap-2 px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold" title={media.name}>
            {media.name}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
            {formatBytes(media.size_bytes)}
            {madeFor.length > 0 && <PlatformIconRow ids={madeFor} size={12} />}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          aria-label={`Delete ${media.name}`}
          className="shrink-0 rounded-md p-1 text-muted transition-colors hover:bg-raised hover:text-danger"
        >
          <Icon name="trash" size={15} />
        </button>
      </div>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setConfirmOpen(false)}
        >
          <div className="card w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
            <p className="text-lg font-extrabold">Delete this file?</p>
            <p className="mt-2 text-sm text-muted">
              &ldquo;{media.name}&rdquo; will be removed and its storage freed.
              {media.in_use && " It's used by a draft, so this will likely be refused."}
            </p>
            {error && <p className="mt-2 text-sm font-semibold text-danger">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className="btn-subtle" onClick={() => setConfirmOpen(false)}>
                Cancel
              </button>
              <button type="button" className="btn-danger" disabled={removing} onClick={() => void remove()}>
                {removing ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function LibraryView({
  templates,
  itemsByTemplate,
  drafts,
  uploads,
  storage,
}: {
  templates: LibraryTemplate[];
  itemsByTemplate: Record<string, MediaRow[]>;
  drafts: StudioDraftRow[];
  uploads: UploadRow[];
  storage: WorkspaceStorageStatus;
}) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>("finished");
  const [filter, setFilter] = useState<MediaFilter>(EMPTY_FILTER);
  const [items, setItems] = useState(itemsByTemplate);
  // A draft that's been through Finish already shows up as a finished item
  // above — only the still-in-progress ones belong in this tab.
  const [draftItems, setDraftItems] = useState(() => drafts.filter((d) => d.status !== "finished"));
  const [uploadItems, setUploadItems] = useState(uploads);
  const [usedBytes, setUsedBytes] = useState(storage.usedBytes);
  useEffect(() => setUsedBytes(storage.usedBytes), [storage.usedBytes]);

  const templateById = new Map(templates.map((t) => [t.id, t]));
  const activeTemplate = templateById.get(filter.template ?? "");

  const allFinished = templates.flatMap((t) => items[t.id] ?? []);
  const finishedTotal = allFinished.length;
  const draftsTotal = draftItems.length;
  const uploadsTotal = uploadItems.length;

  const finishedBytes = groupByBatch(allFinished).reduce(
    (total, group) => total + (group[0].project_size_bytes ?? group.reduce((sum, m) => sum + Math.max(0, m.size_bytes), 0)),
    0,
  );
  const draftsBytes = draftItems.reduce((total, d) => total + (d.media_size_bytes ?? 0), 0);
  const uploadsBytes = uploadItems.reduce((total, m) => total + Math.max(0, m.size_bytes), 0);

  const finishedGroups = groupByBatch(applyMediaFilter(allFinished, filter));
  const activeDrafts = filter.template
    ? draftItems.filter((d) => d.template === filter.template)
    : draftItems;
  // Uploads carry no studio_* fields, so only the type facet can apply here.
  const visibleUploads = applyMediaFilter(uploadItems, { ...filter, platform: null, template: null });

  // Drafts aren't media rows, so their template counts can't come from
  // facetCounts — they're counted off studio_drafts directly.
  const counts: FacetCounts =
    viewMode === "finished"
      ? facetCounts(allFinished, filter)
      : viewMode === "uploads"
        ? facetCounts(uploadItems, { ...filter, platform: null, template: null })
        : {
            type: { all: draftsTotal, video: 0, image: 0 },
            platform: {},
            template: Object.fromEntries(
              templates.map((t) => [t.id, draftItems.filter((d) => d.template === t.id).length])
            ),
          };

  function removeGroup(ids: string[], freedBytes: number) {
    setItems((current) => {
      const next = { ...current };
      for (const templateId of Object.keys(next)) {
        next[templateId] = next[templateId].filter((m) => !ids.includes(m.id));
      }
      return next;
    });
    setUsedBytes((current) => Math.max(0, current - freedBytes));
  }

  function removeDraft(id: string) {
    setDraftItems((current) => current.filter((d) => d.id !== id));
    router.refresh();
  }

  function removeUpload(id: string, freedBytes: number) {
    setUploadItems((current) => current.filter((m) => m.id !== id));
    setUsedBytes((current) => Math.max(0, current - freedBytes));
    router.refresh();
  }

  const storageFull = usedBytes >= storage.limitBytes;

  const STORAGE_CATEGORIES = [
    { key: "finished", label: "Finished", bytes: finishedBytes, color: SERIES[0] },
    { key: "drafts", label: "Drafts", bytes: draftsBytes, color: SERIES[1] },
    { key: "uploads", label: "Uploads", bytes: uploadsBytes, color: SERIES[2] },
  ];

  /** Count behind the studio row's "All" tab — whichever mode is showing. */
  const activeTotal =
    viewMode === "finished" ? finishedTotal : viewMode === "drafts" ? draftsTotal : uploadsTotal;

  const MODES: { key: ViewMode; label: string; total: number }[] = [
    { key: "finished", label: "Finished", total: finishedTotal },
    { key: "drafts", label: "Drafts", total: draftsTotal },
    { key: "uploads", label: "Uploads", total: uploadsTotal },
  ];

  return (
    <div className="fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Library</h1>
          <p className="mt-1 text-sm text-muted">
            {viewMode === "finished"
              ? "Everything you've finished from Content Studio, ready to post."
              : viewMode === "drafts"
                ? "Everything still in progress in Content Studio."
                : "Raw files you've uploaded. These take up storage even when unused."}
          </p>
        </div>
        <div className="relative inline-flex items-center rounded-full border border-line bg-page p-1" aria-label="Library view">
          <span
            aria-hidden
            className="absolute inset-y-1 left-1 w-24 rounded-full bg-surface shadow-sm transition-transform duration-200 ease-out"
            style={{ transform: `translateX(${MODES.findIndex((m) => m.key === viewMode) * 96}px)` }}
          />
          {MODES.map((mode) => (
            <button
              key={mode.key}
              type="button"
              aria-pressed={viewMode === mode.key}
              onClick={() => setViewMode(mode.key)}
              className={`relative z-10 flex w-24 items-center justify-center gap-1.5 rounded-full py-1.5 text-sm font-bold transition-colors ${
                viewMode === mode.key ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {mode.label}
              {mode.total > 0 && (
                <span className={viewMode === mode.key ? "text-ink/50" : "text-muted/60"}>
                  {mode.total}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <section className={`mt-5 rounded-xl border p-4 sm:p-5 ${storageFull ? "border-danger/30 bg-danger/5" : "border-line bg-surface"}`} aria-labelledby="library-storage-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${storageFull ? "bg-danger/10 text-danger" : "bg-primary-soft text-primary-deep"}`}>
                <Icon name="stack" size={16} />
              </span>
              <div>
                <h2 id="library-storage-heading" className="text-sm font-extrabold">Workspace storage</h2>
                <p className="text-xs font-semibold text-muted">{formatStorage(usedBytes)} of {formatStorage(storage.limitBytes)} used</p>
              </div>
            </div>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${storage.autoCleanup ? "bg-primary-soft text-primary-deep" : "bg-page text-muted"}`}>
            Auto cleanup {storage.autoCleanup ? "on" : "off"}
          </span>
        </div>
        <ul className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {STORAGE_CATEGORIES.map((c) => (
            <li key={c.key} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
              <span className="text-[11px] font-semibold text-muted">{c.label}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-page" role="progressbar" aria-label="Workspace storage used" aria-valuemin={0} aria-valuemax={storage.limitBytes} aria-valuenow={Math.min(usedBytes, storage.limitBytes)}>
          {STORAGE_CATEGORIES.map((c) => {
            const pct = (c.bytes / storage.limitBytes) * 100;
            if (pct <= 0) return null;
            return (
              <div
                key={c.key}
                className="h-full transition-[width]"
                style={{ width: `${pct}%`, background: c.color }}
                title={`${c.label}: ${formatStorage(c.bytes)}`}
              />
            );
          })}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-muted">
          {STORAGE_CATEGORIES.map((c) => (
            <span key={c.key}>{c.label} {formatStorage(c.bytes)}</span>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-2xl text-xs leading-5 text-muted">
            {storageFull
              ? "Storage is full. Delete files below or turn on automatic cleanup before adding more media."
              : storage.autoCleanup
                ? "At 1 GB, automatic cleanup deletes the oldest files not used by a post or draft. Turn it off in Storage settings."
                : "Automatic cleanup is off. New uploads will stop when this meter reaches 1 GB."}
          </p>
          <div className="flex items-center gap-2">
            <Link href="/dashboard/settings#storage" className="text-xs font-bold text-primary-deep hover:underline">Storage settings</Link>
            {storageFull && (
              <>
                <a href="#library-files" className="btn-subtle !px-3 !py-1.5 text-xs">Delete files</a>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Studio stays a tab row here — the Library is where you go to find a
          specific project, and tabs show every studio's count at a glance
          without a click. Uploads has no studio, so the row is hidden there
          rather than rendered with every count at zero. */}
      <div id="library-files" className="mt-5 scroll-mt-24 border-b border-line pb-3">
        {viewMode !== "uploads" && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilter({ ...filter, template: null })}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-bold transition-colors ${
                !filter.template
                  ? "border-primary bg-primary-soft text-primary-deep"
                  : "border-line bg-surface text-muted hover:text-ink"
              }`}
            >
              <Icon name="stack" size={14} /> All
              {activeTotal > 0 && (
                <span className={!filter.template ? "text-primary-deep/70" : "text-muted/70"}>
                  {activeTotal}
                </span>
              )}
            </button>
            {templates.map((t) => {
              const count = counts.template[t.id] ?? 0;
              const isActive = t.id === filter.template;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilter({ ...filter, template: t.id })}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-bold transition-colors ${
                    isActive
                      ? "border-primary bg-primary-soft text-primary-deep"
                      : "border-line bg-surface text-muted hover:text-ink"
                  }`}
                >
                  <Icon name={t.icon} size={14} /> {t.label}
                  {count > 0 && (
                    <span className={isActive ? "text-primary-deep/70" : "text-muted/70"}>{count}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
        {/* Platform is the one facet a tab row can't carry — a row per studio
            times a row per platform is the combinatorial mess we're avoiding. */}
        {viewMode === "finished" && (
          <MediaFilterBar
            className="mt-2.5"
            filter={filter}
            onChange={setFilter}
            counts={counts}
            platforms={platformsPresent(allFinished)}
            showType={false}
            showTemplate={false}
          />
        )}
        {/* Uploads has no studio row to fall back on — type is the only facet
            that means anything for a raw file, so it's the one place this
            surfaces as All/Videos/Photos instead of a studio tab row. */}
        {viewMode === "uploads" && (
          <MediaFilterBar
            filter={filter}
            onChange={setFilter}
            counts={counts}
            platforms={[]}
            showPlatform={false}
            showTemplate={false}
          />
        )}
      </div>

      {viewMode === "finished" ? (
        finishedGroups.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-line bg-page/50 p-10 text-center">
            <p className="text-sm font-bold text-ink">
              {finishedTotal > 0 ? "Nothing matches those filters" : "Nothing finished yet"}
            </p>
            <p className="mt-1 text-sm text-muted">
              {finishedTotal > 0
                ? "Try clearing the platform or studio filter."
                : activeTemplate
                  ? `Click Finish on the ${activeTemplate.label} studio's last step to save something here.`
                  : "Click Finish on any studio's last step to save something here."}
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {finishedGroups.map((group) => (
              <LibraryCard
                key={group[0].studio_batch_id || group[0].id}
                group={group}
                template={templateById.get(group[0].studio_template ?? "")}
                onRemoved={removeGroup}
              />
            ))}
          </div>
        )
      ) : viewMode === "drafts" ? (
        activeDrafts.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-line bg-page/50 p-10 text-center">
            <p className="text-sm font-bold text-ink">No drafts {activeTemplate ? "here " : ""}yet</p>
            <p className="mt-1 text-sm text-muted">
              {activeTemplate
                ? `Start the ${activeTemplate.label} studio and it'll be saved here automatically as you go.`
                : "Start a template in Content Studio and it'll be saved here automatically as you go."}
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeDrafts.map((draft) => (
              <DraftCard key={draft.id} draft={draft} template={templateById.get(draft.template)} onDeleted={removeDraft} />
            ))}
          </div>
        )
      ) : visibleUploads.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line bg-page/50 p-10 text-center">
          <p className="text-sm font-bold text-ink">
            {uploadsTotal > 0 ? "Nothing matches those filters" : "No uploaded files"}
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            {uploadsTotal > 0
              ? "Try switching the media type back to All."
              : "Files you upload in Create Post, Batch Scheduler or Content Studio land here. They count toward the storage meter above even when nothing uses them."}
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {visibleUploads.map((media) => (
            <UploadTile key={media.id} media={media} onRemoved={removeUpload} />
          ))}
        </div>
      )}
    </div>
  );
}
