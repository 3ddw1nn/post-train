import Link from "next/link";
import { requireStaffUser } from "@/lib/auth";
import { getR2BucketUsage, listR2Objects, R2_FREE_TIER_BYTES } from "@/lib/r2";
import { listRecords } from "@/lib/db";
import { formatBytes } from "@/lib/format";
import { Icon } from "@/components/icons";
import { StorageFileRow } from "@/components/staff-storage";

export const metadata = { title: "Admin: R2 Storage" };

type WorkspaceRow = { id: string; name: string };

const MEDIA_KEY_RE = /^workspaces\/([^/]+)\/(image|video|pdf|audio)\/([^/]+)\.[^/.]+$/;

function folderName(folderPrefix: string, parentPrefix: string, nameById: Map<string, string>): string {
  const segment = folderPrefix.slice(parentPrefix.length).replace(/\/$/, "");
  return nameById.get(segment) ?? segment;
}

function breadcrumbs(prefix: string) {
  const segments = prefix.split("/").filter(Boolean);
  const crumbs = [{ label: "Storage", prefix: "" }];
  let running = "";
  for (const seg of segments) {
    running += `${seg}/`;
    crumbs.push({ label: seg, prefix: running });
  }
  return crumbs;
}

export default async function StaffStoragePage({
  searchParams,
}: {
  searchParams: Promise<{ prefix?: string; cursor?: string }>;
}) {
  await requireStaffUser();
  const { prefix = "", cursor } = await searchParams;
  const [listing, usage] = await Promise.all([listR2Objects(prefix, cursor), getR2BucketUsage()]);
  const usedPct = Math.min(100, (usage.bytes / R2_FREE_TIER_BYTES) * 100);

  const nameById = new Map<string, string>();
  if (prefix === "workspaces/") {
    const workspaces = await listRecords<WorkspaceRow>("workspaces");
    for (const w of workspaces) nameById.set(w.id, w.name);
  }

  const crumbs = breadcrumbs(prefix);

  return (
    <div className="fade-up">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className="text-3xl font-bold">Storage</h1>
          <p className="mt-1 text-sm text-muted">Every file in the Cloudflare R2 bucket.</p>
        </div>
        <div className="w-full sm:w-80">
          <p className="flex justify-between text-sm text-muted">
            <span>
              <span className="font-bold text-ink">{formatBytes(usage.bytes)}</span> of {formatBytes(R2_FREE_TIER_BYTES)} free
            </span>
            <span>{usage.objectCount.toLocaleString()} {usage.objectCount === 1 ? "file" : "files"}</span>
          </p>
          <div
            className="mt-2 h-2.5 overflow-hidden rounded-full bg-raised"
            role="progressbar"
            aria-label="Free storage used"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(usedPct)}
          >
            <div
              className={`h-full rounded-full ${usedPct >= 80 ? "bg-danger" : "bg-ink"}`}
              style={{ width: `${Math.max(usedPct, usage.bytes > 0 ? 1 : 0)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-1 text-sm text-muted">
        {crumbs.map((c, i) => (
          <span key={c.prefix} className="flex items-center gap-1">
            {i > 0 && <Icon name="chevronRight" size={12} />}
            {i === crumbs.length - 1 ? (
              <span className="font-semibold text-ink">{c.label}</span>
            ) : (
              <Link href={`/staff/storage?prefix=${encodeURIComponent(c.prefix)}`} className="hover:underline">
                {c.label}
              </Link>
            )}
          </span>
        ))}
      </div>

      {listing.folders.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {listing.folders.map((folder) => (
            <Link
              key={folder}
              href={`/staff/storage?prefix=${encodeURIComponent(folder)}`}
              className="flex items-center gap-3 rounded-2xl bg-page p-4 text-sm font-semibold hover:bg-raised"
            >
              <Icon name="folder" size={18} className="text-muted" />
              <span className="truncate">{folderName(folder, prefix, nameById)}</span>
            </Link>
          ))}
        </div>
      )}

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-muted">
            <tr>
              <th className="px-5 py-3 font-semibold">File</th>
              <th className="px-5 py-3 font-semibold">Size</th>
              <th className="px-5 py-3 font-semibold">Last modified</th>
              <th className="px-5 py-3 font-semibold" />
            </tr>
          </thead>
          <tbody>
            {listing.files.map((f) => {
              const match = f.key.match(MEDIA_KEY_RE);
              const kind = match?.[2];
              const mediaId = match?.[3];
              return (
                <StorageFileRow
                  key={f.key}
                  objectKey={f.key}
                  name={f.key.split("/").pop() ?? f.key}
                  size={f.size}
                  lastModified={f.lastModified}
                  media={mediaId && kind ? { id: mediaId, kind } : null}
                />
              );
            })}
            {listing.folders.length === 0 && listing.files.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-muted">
                  Nothing in this folder.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {listing.nextToken && (
        <Link
          href={`/staff/storage?prefix=${encodeURIComponent(prefix)}&cursor=${encodeURIComponent(listing.nextToken)}`}
          className="btn-subtle mt-3 inline-flex"
        >
          Load more
        </Link>
      )}
    </div>
  );
}
