import { createHash } from "node:crypto";
import { createR2DownloadUrl, createR2UploadUrl, fetchR2, r2Enabled } from "./r2";

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

/**
 * Meta, LinkedIn and TikTok hand out signed picture links that stop working
 * within days or weeks. Keep our own copy at connect time and return a link that
 * lasts. A picture is never worth failing a connection over, so any problem
 * falls back to the platform's link.
 */
export async function keepAvatar(platform: string, accountId: string, url: string | null | undefined): Promise<string | null> {
  if (!url || !r2Enabled()) return url ?? null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const contentType = res.headers.get("content-type")?.split(";")[0] ?? "";
    if (!res.ok || !TYPES.includes(contentType)) return url;
    const bytes = await res.arrayBuffer();
    if (!bytes.byteLength || bytes.byteLength > MAX_BYTES) return url;

    // One file per account, so reconnecting replaces the old picture.
    const id = createHash("sha256").update(`${platform}:${accountId}`).digest("hex").slice(0, 32);
    const upload = await createR2UploadUrl({ key: `avatars/${id}`, contentType, contentLength: bytes.byteLength });
    const put = await fetchR2(upload, { method: "PUT", headers: { "Content-Type": contentType }, body: bytes });
    return put.ok ? `/api/avatar/${id}` : url;
  } catch {
    return url;
  }
}

export async function avatarDownloadUrl(id: string): Promise<string | null> {
  return /^[0-9a-f]{32}$/.test(id) && r2Enabled() ? await createR2DownloadUrl(`avatars/${id}`) : null;
}
