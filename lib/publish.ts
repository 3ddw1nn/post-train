// Publishing pipeline per spec 11 §5: fan-out per destination, independent
// success/failure, post ends `posted` if ≥1 destination succeeded else `failed`,
// then failure-alert/summary emails and a signed webhook.
//
// Every platform has a real adapter behind the same PublishOutcome signature.
import { createHmac, randomBytes } from "node:crypto";
import { convexMutation, convexQuery, listRecords, now, uid } from "./db";
import { platform as platformOf } from "./platforms";
import type { PostRow, SocialAccountRow } from "./posts";
import { queueEmail } from "./emails";
import { decryptJson } from "./secretbox";
import { isBlueskyError, publishToBluesky, type BlueskyCredentials } from "./bluesky";
import { isTwitterError, publishToTwitter, type TwitterCredentials } from "./twitter";
import { isMastodonError, publishToMastodon, type MastodonCredentials } from "./mastodon";
import { isLinkedInError, publishToLinkedIn, type LinkedInCredentials } from "./linkedin";
import { isYouTubeError, publishToYouTube, type YouTubeCredentials } from "./youtube-publish";
import { isPinterestError, publishToPinterest } from "./pinterest-publish";
import { refreshPinterestToken, type PinterestCredentials as PinterestOAuthCredentials } from "./pinterest";
import { isTikTokError, publishToTikTok, type TikTokCredentials } from "./tiktok-publish";
import { isTikTokError as isTikTokLoginError, refreshTikTokToken } from "./tiktok";
import { isTumblrError, type TumblrCredentials } from "./tumblr";
import { publishToTumblr } from "./tumblr-publish";
import { isFacebookError, type FacebookCredentials } from "./facebook";
import { publishToFacebook } from "./facebook-publish";
import { isInstagramError, type InstagramCredentials } from "./instagram";
import { publishToInstagram } from "./instagram-publish";
import { isThreadsError, type ThreadsCredentials } from "./threads";
import { publishToThreads } from "./threads-publish";
import { requireEnv } from "./oauth-state";
import { encryptJson } from "./secretbox";
import { readMediaBytes } from "./media";
import { api } from "@/convex/_generated/api";

type PublishOutcome =
  | { success: true; platform_post_id: string; share_url: string }
  | { success: false; error_code: string; error_message: string };

type DestinationRow = SocialAccountRow & { dest_id: number; credentials?: string | null };

type PublishMedia = { id: string; bytes: Buffer; mime: string; kind: string; studioPlatformId?: string | null };

async function loadPostMedia(postId: string): Promise<PublishMedia[]> {
  const mediaIds = await convexQuery<string[]>(api.posts.getMediaIds, { post_id: postId });
  const files = await Promise.all(mediaIds.map((id) => readMediaBytes(id)));
  return files
    .filter((f): f is NonNullable<typeof f> => f !== null)
    .map((f) => ({ id: f.row.id, bytes: f.bytes, mime: f.row.mime_type, kind: f.row.kind, studioPlatformId: f.row.studio_platform_id }));
}

async function publishToPlatform(
  account: DestinationRow,
  post: PostRow,
  media: PublishMedia[]
): Promise<PublishOutcome> {
  if (account.status !== "active") {
    return {
      success: false,
      error_code: "auth_expired",
      error_message: `${platformOf(account.platform)?.name ?? account.platform} access token expired — reconnect this account.`,
    };
  }

  const configurations = post.platform_configurations ? JSON.parse(post.platform_configurations) as Record<string, Record<string, unknown>> : {};
  const variantMediaId = configurations[account.platform]?.video_variant_media_id;
  if (typeof variantMediaId === "string") {
    media = media.filter((item) => item.id === variantMediaId);
  }

  if (account.platform === "bluesky") {
    if (!account.credentials) {
      // Never let a real platform fall through to the simulator.
      await convexMutation(api.accounts.patchAccount, {
        id: account.id,
        patch: { status: "needs_reauth" },
      });
      return {
        success: false,
        error_code: "auth_expired",
        error_message: "Bluesky credentials missing — reconnect this account.",
      };
    }
    try {
      const creds = decryptJson<BlueskyCredentials>(account.credentials);
      const result = await publishToBluesky(creds, post.caption, media);
      return { success: true, ...result };
    } catch (e) {
      const code = isBlueskyError(e) ? e.code : "platform_error";
      if (code === "auth_expired") {
        await convexMutation(api.accounts.patchAccount, {
          id: account.id,
          patch: { status: "needs_reauth" },
        });
      }
      return {
        success: false,
        error_code: code,
        error_message: e instanceof Error ? e.message : "Bluesky publish failed.",
      };
    }
  }

  if (account.platform === "twitter") {
    if (!account.credentials) {
      await convexMutation(api.accounts.patchAccount, {
        id: account.id,
        patch: { status: "needs_reauth" },
      });
      return {
        success: false,
        error_code: "auth_expired",
        error_message: "Twitter credentials missing — reconnect this account.",
      };
    }
    try {
      const creds = decryptJson<TwitterCredentials>(account.credentials);
      const { result, refreshedCreds } = await publishToTwitter(creds, account.username, post.caption);
      if (refreshedCreds) {
        await convexMutation(api.accounts.patchAccount, {
          id: account.id,
          patch: { credentials: encryptJson(refreshedCreds) },
        });
      }
      return { success: true, ...result };
    } catch (e) {
      const code = isTwitterError(e) ? e.code : "platform_error";
      if (code === "auth_expired") {
        await convexMutation(api.accounts.patchAccount, {
          id: account.id,
          patch: { status: "needs_reauth" },
        });
      }
      return {
        success: false,
        error_code: code,
        error_message: e instanceof Error ? e.message : "Twitter publish failed.",
      };
    }
  }

  if (account.platform === "mastodon") {
    if (!account.credentials) {
      await convexMutation(api.accounts.patchAccount, {
        id: account.id,
        patch: { status: "needs_reauth" },
      });
      return {
        success: false,
        error_code: "auth_expired",
        error_message: "Mastodon credentials missing — reconnect this account.",
      };
    }
    try {
      const creds = decryptJson<MastodonCredentials>(account.credentials);
      const result = await publishToMastodon(creds, account.username, post.caption);
      return { success: true, ...result };
    } catch (e) {
      const code = isMastodonError(e) ? e.code : "platform_error";
      if (code === "auth_expired") {
        await convexMutation(api.accounts.patchAccount, {
          id: account.id,
          patch: { status: "needs_reauth" },
        });
      }
      return {
        success: false,
        error_code: code,
        error_message: e instanceof Error ? e.message : "Mastodon publish failed.",
      };
    }
  }

  if (account.platform === "linkedin") {
    if (!account.credentials || !account.platform_account_id) {
      await convexMutation(api.accounts.patchAccount, {
        id: account.id,
        patch: { status: "needs_reauth" },
      });
      return {
        success: false,
        error_code: "auth_expired",
        error_message: "LinkedIn credentials missing — reconnect this account.",
      };
    }
    try {
      const creds = decryptJson<LinkedInCredentials>(account.credentials);
      const result = await publishToLinkedIn(creds, account.platform_account_id, post.caption);
      return { success: true, ...result };
    } catch (e) {
      const code = isLinkedInError(e) ? e.code : "platform_error";
      if (code === "auth_expired") {
        await convexMutation(api.accounts.patchAccount, {
          id: account.id,
          patch: { status: "needs_reauth" },
        });
      }
      return {
        success: false,
        error_code: code,
        error_message: e instanceof Error ? e.message : "LinkedIn publish failed.",
      };
    }
  }

  if (account.platform === "youtube") {
    if (!account.credentials) {
      await convexMutation(api.accounts.patchAccount, {
        id: account.id,
        patch: { status: "needs_reauth" },
      });
      return {
        success: false,
        error_code: "auth_expired",
        error_message: "YouTube credentials missing — reconnect this account.",
      };
    }

    // YouTube requires at least one video
    if (media.length === 0) {
      return {
        success: false,
        error_code: "platform_error",
        error_message: "YouTube requires at least one video to post.",
      };
    }

    try {
      const creds = decryptJson<YouTubeCredentials>(account.credentials);
      // Use the first video in the media array
      const videoMedia = media.find((m) => m.kind === "video");
      if (!videoMedia) {
        return {
          success: false,
          error_code: "platform_error",
          error_message: "No video found in post media.",
        };
      }
      const { refreshedCreds, ...result } = await publishToYouTube(
        creds,
        videoMedia.bytes,
        post.caption || "Post Train Video",
        post.caption || ""
      );
      if (refreshedCreds) {
        await convexMutation(api.accounts.patchAccount, {
          id: account.id,
          patch: { credentials: encryptJson(refreshedCreds) },
        });
      }
      return { success: true, ...result };
    } catch (e) {
      const code = isYouTubeError(e) ? e.code : "platform_error";
      if (code === "auth_expired") {
        await convexMutation(api.accounts.patchAccount, {
          id: account.id,
          patch: { status: "needs_reauth" },
        });
      }
      return {
        success: false,
        error_code: code,
        error_message: e instanceof Error ? e.message : "YouTube publish failed.",
      };
    }
  }

  if (account.platform === "pinterest") {
    if (!account.credentials) {
      await convexMutation(api.accounts.patchAccount, {
        id: account.id,
        patch: { status: "needs_reauth" },
      });
      return {
        success: false,
        error_code: "auth_expired",
        error_message: "Pinterest credentials missing — reconnect this account.",
      };
    }

    // Pinterest requires at least one image
    if (media.length === 0) {
      return {
        success: false,
        error_code: "platform_error",
        error_message: "Pinterest requires at least one image to post.",
      };
    }

    try {
      let creds = decryptJson<PinterestOAuthCredentials>(account.credentials);
      // Pinterest access tokens last 30 days. Refresh before a publish when the
      // token is near expiry, then persist the rotated credentials immediately.
      if (creds.expires_at <= Date.now() + 60_000) {
        creds = await refreshPinterestToken(creds);
        await convexMutation(api.accounts.patchAccount, {
          id: account.id,
          patch: { credentials: encryptJson(creds) },
        });
      }
      // Use the first image in the media array
      const imageMedia = media.find((m) => m.kind === "image");
      if (!imageMedia) {
        return {
          success: false,
          error_code: "platform_error",
          error_message: "No image found in post media.",
        };
      }

      // For MVP, we're pinning from a temporary URL. In production, this should
      // be a publicly accessible URL (e.g., from R2). For now, we'll create
      // the pin with the description only, without the image.
      // TODO: Upload image to temp storage and provide URL to Pinterest
      const result = await publishToPinterest(
        creds,
        post.caption || "Shared from Post Train",
        "" // Empty URL for MVP — will need public R2 URL in production
      );
      return { success: true, ...result };
    } catch (e) {
      const code = isPinterestError(e) ? e.code : "platform_error";
      if (code === "auth_expired") {
        await convexMutation(api.accounts.patchAccount, {
          id: account.id,
          patch: { status: "needs_reauth" },
        });
      }
      return {
        success: false,
        error_code: code,
        error_message: e instanceof Error ? e.message : "Pinterest publish failed.",
      };
    }
  }

  if (account.platform === "tiktok") {
    if (!account.credentials) {
      await convexMutation(api.accounts.patchAccount, {
        id: account.id,
        patch: { status: "needs_reauth" },
      });
      return {
        success: false,
        error_code: "auth_expired",
        error_message: "TikTok credentials missing — reconnect this account.",
      };
    }

    // TikTok requires at least one video
    if (media.length === 0) {
      return {
        success: false,
        error_code: "platform_error",
        error_message: "TikTok requires at least one video to post.",
      };
    }

    try {
      let creds = decryptJson<TikTokCredentials>(account.credentials);
      // Use the first video in the media array
      const videoMedia = media.find((m) => m.kind === "video");
      if (!videoMedia) {
        return {
          success: false,
          error_code: "platform_error",
          error_message: "No video found in post media.",
        };
      }
      if (creds.expires_at <= Date.now() + 60_000) {
        creds = await refreshTikTokToken(creds);
        await convexMutation(api.accounts.patchAccount, { id: account.id, patch: { credentials: encryptJson(creds) } });
      }
      const result = await publishToTikTok(creds, videoMedia.bytes);
      return { success: true, ...result };
    } catch (e) {
      const code = isTikTokError(e) || isTikTokLoginError(e) ? e.code : "platform_error";
      if (code === "auth_expired") {
        await convexMutation(api.accounts.patchAccount, {
          id: account.id,
          patch: { status: "needs_reauth" },
        });
      }
      return {
        success: false,
        error_code: code,
        error_message: e instanceof Error ? e.message : "TikTok publish failed.",
      };
    }
  }

  if (account.platform === "tumblr") {
    if (!account.credentials) {
      await convexMutation(api.accounts.patchAccount, { id: account.id, patch: { status: "needs_reauth" } });
      return { success: false, error_code: "auth_expired", error_message: "Tumblr credentials missing — reconnect this account." };
    }
    try {
      const creds = decryptJson<TumblrCredentials>(account.credentials);
      const text = typeof configurations.tumblr?.caption === "string" ? configurations.tumblr.caption : post.caption;
      const { result, refreshedCreds } = await publishToTumblr(creds, account.username, text);
      if (refreshedCreds) await convexMutation(api.accounts.patchAccount, { id: account.id, patch: { credentials: encryptJson(refreshedCreds) } });
      return { success: true, ...result };
    } catch (error) {
      const code = isTumblrError(error) ? error.code : "platform_error";
      if (code === "auth_expired") await convexMutation(api.accounts.patchAccount, { id: account.id, patch: { status: "needs_reauth" } });
      return { success: false, error_code: code, error_message: error instanceof Error ? error.message : "Tumblr publish failed." };
    }
  }

  if (account.platform === "instagram") {
    if (!account.credentials) {
      await convexMutation(api.accounts.patchAccount, { id: account.id, patch: { status: "needs_reauth" } });
      return { success: false, error_code: "auth_expired", error_message: "Instagram credentials missing — reconnect this account." };
    }

    const item = media.find((m) => m.kind === "image") ?? media.find((m) => m.kind === "video");
    if (!item) {
      return { success: false, error_code: "platform_error", error_message: "Instagram requires an image or video to post." };
    }

    try {
      const appUrl = requireEnv("NEXT_PUBLIC_APP_URL");
      const creds = decryptJson<InstagramCredentials>(account.credentials);
      const result = await publishToInstagram(creds, post.caption, {
        url: `${appUrl}/api/media-file/${item.id}`,
        kind: item.kind === "video" ? "video" : "image",
      });
      return { success: true, ...result };
    } catch (e) {
      const code = isInstagramError(e) ? e.code : "platform_error";
      if (code === "auth_expired") await convexMutation(api.accounts.patchAccount, { id: account.id, patch: { status: "needs_reauth" } });
      return { success: false, error_code: code, error_message: e instanceof Error ? e.message : "Instagram publish failed." };
    }
  }

  if (account.platform === "threads") {
    if (!account.credentials) {
      await convexMutation(api.accounts.patchAccount, { id: account.id, patch: { status: "needs_reauth" } });
      return { success: false, error_code: "auth_expired", error_message: "Threads credentials missing — reconnect this account." };
    }

    try {
      const appUrl = requireEnv("NEXT_PUBLIC_APP_URL");
      const creds = decryptJson<ThreadsCredentials>(account.credentials);
      const item = media.find((m) => m.kind === "image") ?? media.find((m) => m.kind === "video");
      const result = await publishToThreads(
        creds,
        account.username,
        post.caption,
        item ? { url: `${appUrl}/api/media-file/${item.id}`, kind: item.kind === "video" ? "video" : "image" } : undefined
      );
      return { success: true, ...result };
    } catch (e) {
      const code = isThreadsError(e) ? e.code : "platform_error";
      if (code === "auth_expired") await convexMutation(api.accounts.patchAccount, { id: account.id, patch: { status: "needs_reauth" } });
      return { success: false, error_code: code, error_message: e instanceof Error ? e.message : "Threads publish failed." };
    }
  }

  if (account.platform === "facebook") {
    if (!account.credentials) {
      await convexMutation(api.accounts.patchAccount, { id: account.id, patch: { status: "needs_reauth" } });
      return { success: false, error_code: "auth_expired", error_message: "Facebook credentials missing — reconnect this account." };
    }

    try {
      const appUrl = requireEnv("NEXT_PUBLIC_APP_URL");
      const result = await publishToFacebook(
        decryptJson<FacebookCredentials>(account.credentials),
        post.caption,
        media.map((m) => ({ url: `${appUrl}/api/media-file/${m.id}`, kind: m.kind === "video" ? "video" : "image" }))
      );
      return { success: true, ...result };
    } catch (e) {
      const code = isFacebookError(e) ? e.code : "platform_error";
      if (code === "auth_expired") await convexMutation(api.accounts.patchAccount, { id: account.id, patch: { status: "needs_reauth" } });
      return { success: false, error_code: code, error_message: e instanceof Error ? e.message : "Facebook publish failed." };
    }
  }

  // Never claim a live post that didn't happen; only pretend in development.
  if (process.env.NODE_ENV === "production") {
    return { success: false, error_code: "platform_error", error_message: `Posting to ${account.platform} isn't supported yet.` };
  }
  const platformPostId = randomBytes(9).toString("hex");
  const p = platformOf(account.platform);
  return {
    success: true,
    platform_post_id: platformPostId,
    share_url: p ? p.shareUrl(account.username, platformPostId) : "",
  };
}

export async function publishPost(post: PostRow): Promise<void> {
  await convexMutation(api.publish.patchPostStatus, {
    id: post.id,
    status: "processing",
    posted_at: null,
  });
  const destinations = await convexQuery<DestinationRow[]>(
    api.publish.destinationsForPost,
    { post_id: post.id }
  );
  const needsMedia = destinations.some(
    (d) => d.platform === "bluesky" || d.platform === "facebook" || d.platform === "youtube" || d.platform === "pinterest" || d.platform === "tiktok" || d.platform === "instagram" || d.platform === "threads"
  );
  const media = needsMedia ? await loadPostMedia(post.id) : [];

  const results: {
    platform: string;
    success: boolean;
    share_url?: string;
    error?: string;
    error_code?: string;
  }[] = [];
  let anySuccess = false;
  for (const account of destinations) {
    // Video Editor hands off one output per destination. If this is that
    // kind of studio batch, publish only the render made for this account's
    // platform; ordinary posts (which have no studioPlatformId) keep their
    // existing full media set.
    const destinationMedia = media.some((item) => item.studioPlatformId)
      ? media.filter((item) => !item.studioPlatformId || item.studioPlatformId === account.platform)
      : media;
    const outcome = await publishToPlatform(account, post, destinationMedia);
    await convexMutation(api.publish.recordPublishResult, {
      id: uid(),
      post_id: post.id,
      social_account_id: account.id,
      dest_id: account.dest_id,
      platform: account.platform,
      success: outcome.success ? 1 : 0,
      platform_post_id: outcome.success ? outcome.platform_post_id : null,
      share_url: outcome.success ? outcome.share_url : null,
      error_code: outcome.success ? null : outcome.error_code,
      error_message: outcome.success ? null : outcome.error_message,
    });
    if (outcome.success) anySuccess = true;
    results.push({
      platform: account.platform,
      success: outcome.success,
      ...(outcome.success
        ? { share_url: outcome.share_url }
        : { error: outcome.error_message, error_code: outcome.error_code }),
    });
  }

  const finalStatus = anySuccess ? "posted" : "failed";
  await convexMutation(api.publish.patchPostStatus, {
    id: post.id,
    status: finalStatus,
    posted_at: now(),
    succeeded: results.filter((result) => result.success).length,
    total: results.length,
    auth_expired: results.some((result) => result.error_code === "auth_expired"),
  });

  // Emails per user preferences
  const user = await convexQuery<{
    id: string;
    email_failure_alerts: number;
    email_post_summary: number;
  } | null>(api.auth.getUserById, { id: post.created_by });
  if (user) {
    if (user.email_failure_alerts) {
      for (const r of results.filter((r) => !r.success)) {
        await queueEmail(
          user.id,
          "post_failure",
          `Post failed on ${r.platform}`,
          `Your post "${post.caption.slice(0, 60)}" failed on ${r.platform}: ${r.error}`
        );
      }
    }
    if (user.email_post_summary) {
      await queueEmail(
        user.id,
        "post_summary",
        `Post summary: ${results.filter((r) => r.success).length}/${results.length} platforms succeeded`,
        results
          .map((r) => `${r.platform}: ${r.success ? `posted — ${r.share_url}` : `failed — ${r.error}`}`)
          .join("\n")
      );
    }
  }

  // Signed webhook (single URL per workspace, HMAC-SHA256)
  const ws = await convexQuery<{ webhook_url: string | null; webhook_secret: string } | null>(
    api.records.getByLegacyId,
    { table: "workspaces", id: post.workspace_id }
  );
  if (ws?.webhook_url) {
    const payload = JSON.stringify({ event: "post.completed", post_id: post.id, results });
    const signature = createHmac("sha256", ws.webhook_secret).update(payload).digest("hex");
    const deliveryId = uid();
    await convexMutation(api.publish.createWebhookDelivery, {
      id: deliveryId,
      workspace_id: post.workspace_id,
      event: "post.completed",
      payload,
    });
    // ponytail: single attempt, no retry/backoff queue. Upgrade path: retries via
    // webhook_deliveries.attempts + next_retry_at scanning in the worker tick.
    fetch(ws.webhook_url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Signature": signature },
      body: payload,
    })
      .then((res) =>
        convexMutation(api.publish.patchWebhookDelivery, {
          id: deliveryId,
          status: res.ok ? "delivered" : `failed_${res.status}`,
        })
      )
      .catch(() =>
        convexMutation(api.publish.patchWebhookDelivery, {
          id: deliveryId,
          status: "failed_network",
        })
      );
  }
}

/** Worker tick: publish everything due. */
export async function processDuePosts(): Promise<number> {
  const due = await convexQuery<PostRow[]>(api.publish.duePosts, { now: now(), limit: 25 });
  for (const post of due) await publishPost(post);
  return due.length;
}
