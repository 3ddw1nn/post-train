// Facebook Page publishing. Like Instagram, Facebook fetches media itself, so
// callers pass the app's public /api/media-file/:id address.
// https://developers.facebook.com/docs/pages-api/posts
import { FacebookError, type FacebookCredentials } from "./facebook";

const GRAPH_URL = "https://graph.facebook.com/v21.0";

async function send(creds: FacebookCredentials, edge: string, body: Record<string, unknown>) {
  const res = await fetch(`${GRAPH_URL}/${creds.page_id}/${edge}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ access_token: creds.access_token, ...body }),
  });
  const json = await res.json().catch(() => ({})) as { id?: string; error?: { message?: string; code?: number } };
  if (!res.ok || !json.id) {
    throw new FacebookError(`Facebook post failed: ${json.error?.message ?? "unknown error"}`, json.error?.code === 190 ? "auth_expired" : "platform_error");
  }
  return json.id;
}

/** Text, one or more photos, or a single video (Pages can't mix the two). */
export async function publishToFacebook(
  creds: FacebookCredentials,
  message: string,
  media: { url: string; kind: "image" | "video" }[]
): Promise<{ platform_post_id: string; share_url: string }> {
  const video = media.find((m) => m.kind === "video");
  let id: string;
  if (video) {
    id = await send(creds, "videos", { file_url: video.url, description: message });
  } else {
    const photos: string[] = [];
    for (const m of media) photos.push(await send(creds, "photos", { url: m.url, published: false }));
    id = await send(creds, "feed", {
      message,
      ...(photos.length ? { attached_media: photos.map((media_fbid) => ({ media_fbid })) } : {}),
    });
  }
  return { platform_post_id: id, share_url: `https://www.facebook.com/${id}` };
}
