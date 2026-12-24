import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const nullableString = v.union(v.string(), v.null());
const nullableNumber = v.union(v.number(), v.null());

export default defineSchema({
  users: defineTable({
    id: v.string(),
    email: v.string(),
    password_hash: nullableString,
    display_name: v.string(),
    avatar_url: nullableString,
    persona: nullableString,
    onboarded_at: nullableString,
    timezone: v.string(),
    pref_24h_time: v.number(),
    pref_filename_caption: v.number(),
    pref_server_video_processing: v.number(),
    email_automation: v.number(),
    email_failure_alerts: v.number(),
    email_post_summary: v.number(),
    weekly_posting_goal: v.number(),
    free_posts_used: v.number(),
    upsell_dismissed: v.number(),
    first_subscribed_at: nullableString,
    session_epoch: v.number(),
    is_staff: v.optional(v.number()),
    created_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_email", ["email"]),

  workspaces: defineTable({
    id: v.string(),
    owner_id: v.string(),
    name: v.string(),
    randomize_queue_time: v.number(),
    // Enabled by default. When storage reaches the included limit, new
    // uploads may remove the workspace's oldest safely-deletable media.
    auto_cleanup_storage: v.optional(v.number()),
    webhook_url: nullableString,
    webhook_secret: v.string(),
    created_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_owner", ["owner_id"]),

  workspace_members: defineTable({
    workspace_id: v.string(),
    user_id: v.string(),
    role: v.string(),
    created_at: v.string(),
  })
    .index("by_workspace", ["workspace_id"])
    .index("by_user", ["user_id"])
    .index("by_workspace_user", ["workspace_id", "user_id"]),

  subscriptions: defineTable({
    id: v.string(),
    user_id: v.string(),
    plan: v.string(),
    interval: v.string(),
    status: v.string(),
    cancel_at_period_end: v.number(),
    trial_ends_at: nullableString,
    current_period_end: nullableString,
    api_addon: v.number(),
    api_addon_interval: nullableString,
    stripe_customer_id: v.optional(nullableString),
    stripe_subscription_id: v.optional(nullableString),
    created_at: v.string(),
    updated_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_user", ["user_id"])
    .index("by_stripe_customer", ["stripe_customer_id"]),

  // Append-only record of purchased AI credits and the spending of them.
  // Scoped to the subscriber (user_id), matching studioAiMonthlyCredits.
  //
  // Only the PURCHASED side lives here. The monthly allowance is derived by
  // summing studio_jobs.credits since the period start, so an allowance-only
  // render writes no ledger row — that keeps pre-ledger job history counted
  // (see studioJobs.creditsUsedSince) instead of silently refunding it.
  credit_ledger: defineTable({
    id: v.string(),
    user_id: v.string(),
    kind: v.string(), // purchase | spend | refund
    // Always positive. `kind` carries the direction so a sum is never
    // accidentally signed the wrong way.
    credits: v.number(),
    reason: v.string(), // top-up | ai-ugc | ...
    ref_id: nullableString, // studio job id for spend, pack id for purchase
    // Set on purchases only, and the idempotency key: Stripe retries webhooks,
    // so a second delivery for the same session must not grant twice.
    stripe_session_id: v.optional(nullableString),
    created_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_user", ["user_id"])
    .index("by_stripe_session", ["stripe_session_id"]),

  social_accounts: defineTable({
    id: v.number(),
    workspace_id: v.string(),
    platform: v.string(),
    username: v.string(),
    display_name: nullableString,
    avatar_url: nullableString,
    platform_account_id: nullableString,
    status: v.string(),
    connected_at: v.string(),
    // AES-256-GCM-encrypted JSON of platform auth (e.g. Bluesky app password).
    // Never returned by list/get queries — only publish.destinationsForPost.
    credentials: v.optional(nullableString),
    // When the person has to sign in again (epoch ms); see loginExpiry.ts.
    login_expires_at: v.optional(v.number()),
  })
    .index("by_legacy_id", ["id"])
    .index("by_workspace", ["workspace_id"])
    .index("by_workspace_platform", ["workspace_id", "platform"]),

  media: defineTable({
    id: v.string(),
    workspace_id: v.string(),
    name: v.string(),
    mime_type: v.string(),
    size_bytes: v.number(),
    kind: v.string(),
    duration_s: nullableNumber,
    width: nullableNumber,
    height: nullableNumber,
    upload_status: v.string(),
    created_at: v.string(),
    // Set by the Thumbnail Maker tool ("attach to video") — the id of a
    // media row (kind "image") to use as this video's cover. Optional so
    // existing rows, and every media kind that isn't a video, stay unset.
    thumbnail_media_id: v.optional(nullableString),
    // Set by a Content Studio template's "Finish" step — this row belongs in
    // the Library. studio_batch_id groups outputs finished together in the
    // same action (Slideshow finishes N slides at once); studio_finished_at
    // being non-null is what actually makes a row a Library item.
    studio_template: v.optional(nullableString), // "grid-2x2" | "fade-in" | "ai-ugc" | "slideshow" | "thumbnail"
    studio_batch_id: v.optional(nullableString),
    // The saved Studio draft that owns this finished output. This makes a
    // project exclusively Draft or Finished, never both.
    studio_draft_id: v.optional(nullableString),
    studio_finished_at: v.optional(nullableString),
    // Display metadata captured when a studio output is finished. This keeps
    // Library cards human-readable without exposing generated file names.
    studio_campaign_name: v.optional(nullableString),
    studio_platform_ids: v.optional(v.array(v.string())),
    // For multi-destination video renders, each output keeps the exact
    // destination and aspect it was rendered for. Create Post reads these
    // fields to avoid pairing a platform with the wrong exported video.
    studio_platform_id: v.optional(nullableString),
    studio_aspect_ratio: v.optional(nullableString),
    // JSON-encoded Record<platformId, caption> written by the studio at
    // Finish time — lets Create Post 2 preload each destination's caption
    // when handed off from Publish/the Library, instead of starting blank.
    studio_platform_captions: v.optional(nullableString),
    // The source prompt and requested length used to generate the platform
    // captions. Create Post restores both so creators can keep iterating.
    studio_caption_brief: v.optional(nullableString),
    studio_caption_length: v.optional(nullableString),
  })
    .index("by_legacy_id", ["id"])
    .index("by_workspace", ["workspace_id"])
    .index("by_workspace_status", ["workspace_id", "upload_status"])
    .index("by_workspace_template", ["workspace_id", "studio_template"]),

  posts: defineTable({
    id: v.string(),
    workspace_id: v.string(),
    created_by: v.string(),
    type: v.string(),
    caption: v.string(),
    status: v.string(),
    is_draft: v.number(),
    scheduled_at: nullableString,
    used_queue: v.number(),
    queue_timezone: nullableString,
    platform_configurations: nullableString,
    account_configurations: nullableString,
    free_credits_used: v.number(),
    posted_at: nullableString,
    created_at: v.string(),
    updated_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_workspace", ["workspace_id"])
    .index("by_workspace_status", ["workspace_id", "status"])
    .index("by_due", ["status", "is_draft", "scheduled_at"]),

  post_media: defineTable({
    post_id: v.string(),
    media_id: v.string(),
    sort_order: v.number(),
  })
    .index("by_post", ["post_id"])
    .index("by_media", ["media_id"]),

  post_destinations: defineTable({
    id: v.number(),
    post_id: v.string(),
    social_account_id: v.number(),
    caption_override: nullableString,
    status: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_post", ["post_id"])
    .index("by_account", ["social_account_id"]),

  post_results: defineTable({
    id: v.string(),
    post_id: v.string(),
    social_account_id: v.number(),
    platform: v.string(),
    success: v.number(),
    platform_post_id: nullableString,
    share_url: nullableString,
    error_code: nullableString,
    error_message: nullableString,
    completed_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_post", ["post_id"]),

  analytics_records: defineTable({
    id: v.string(),
    post_result_id: v.string(),
    workspace_id: v.string(),
    platform: v.string(),
    platform_post_id: nullableString,
    view_count: v.number(),
    like_count: v.number(),
    comment_count: v.number(),
    share_count: v.number(),
    cover_image_url: nullableString,
    share_url: nullableString,
    video_description: nullableString,
    duration: nullableNumber,
    platform_created_at: nullableString,
    last_synced_at: nullableString,
    match_confidence: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_result", ["post_result_id"])
    .index("by_workspace", ["workspace_id"])
    .index("by_workspace_platform", ["workspace_id", "platform"]),

  queue_slots: defineTable({
    id: v.number(),
    workspace_id: v.string(),
    time_local: v.string(),
    days: v.string(),
    created_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_workspace", ["workspace_id"])
    .index("by_workspace_and_id", ["workspace_id", "id"]),

  // Content Studio render/generation jobs (grid-2x2 | fade-in | ai-ugc),
  // driven by the in-process worker (lib/studio.ts state machine).
  studio_jobs: defineTable({
    id: v.string(),
    workspace_id: v.string(),
    created_by: v.string(),
    notification_group_id: v.optional(v.string()),
    template: v.string(), // grid-2x2 | fade-in | ai-ugc
    status: v.string(), // queued | generating | compositing | done | failed
    params: v.string(), // JSON: media_ids/caption/persona/script/cta_media_id/aspect_ratio
    provider: nullableString, // creatify | fal | null (pure-ffmpeg templates)
    provider_job_id: nullableString,
    provider_video_url: nullableString,
    output_media_id: nullableString,
    output_media_ids: v.optional(nullableString), // JSON string[] — multi-output templates (e.g. slideshow)
    error_message: nullableString,
    attempts: v.number(),
    lease_until: nullableString,
    // Metered cost of this render (ai-ugc only; 1 credit = 5s of video).
    // Optional because rows created before metering carry no value — readers
    // fall back to 1 rather than 0 so history can't be replayed for free.
    credits: v.optional(v.number()),
    created_at: v.string(),
    updated_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_workspace", ["workspace_id"])
    .index("by_workspace_id_and_created_by_and_notification_group_id", ["workspace_id", "created_by", "notification_group_id"])
    .index("by_status", ["status"]),

  // Durable in-app activity for work that can finish after the user leaves
  // the initiating screen. A dedupe key lets one item move from processing to
  // ready/failed instead of adding a second, disconnected notification.
  notifications: defineTable({
    id: v.string(),
    user_id: v.string(),
    workspace_id: v.string(),
    dedupe_key: v.string(),
    type: v.string(), // studio_render | post_publish | account | workspace | billing
    status: v.string(), // processing | success | error | info
    title: v.string(),
    message: v.string(),
    href: nullableString,
    read_at: nullableString,
    toast_shown_at: nullableString,
    created_at: v.string(),
    updated_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_user_id_and_workspace_id", ["user_id", "workspace_id"])
    .index("by_user_id_and_dedupe_key", ["user_id", "dedupe_key"]),

  // Saved Content Studio drafts — lets a user leave the wizard mid-edit
  // (Templates, Custom, or a copied IG/TikTok post) and resume later.
  studio_drafts: defineTable({
    id: v.string(),
    workspace_id: v.string(),
    created_by: v.string(),
    template: v.string(), // "slideshow" (matches STUDIO_TEMPLATES)
    mode: v.string(), // "templates" | "custom" | "copy" — drives the origin tag
    source_platform: nullableString, // "Instagram" | "TikTok" — only set when mode === "copy"
    title: v.string(),
    cover_image_url: nullableString,
    state: v.string(), // JSON blob of resumable wizard fields
    // Set by the studio's Finish button (alongside marking the output media
    // finished) — undefined/"drafting" is the normal editable state. Kept
    // separate from `state` so flipping it never requires resending the
    // whole resumable blob just to lock/unlock a draft.
    status: v.optional(v.string()), // "drafting" | "finished"
    // The exact rendered media rows promoted to the Library by Finish. This
    // lets an edited project leave the Library without affecting its source
    // uploads or any other finished project.
    finished_media_ids: v.optional(v.array(v.string())),
    created_at: v.string(),
    updated_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_workspace", ["workspace_id"]),

  // Curated "trending post" library shown on the Explore page. Global/shared
  // across all workspaces (like support_messages) — not workspace-scoped.
  // v1 is seeded with original placeholder content; a real ingestion source
  // can populate this same shape later with no UI changes.
  explore_items: defineTable({
    id: v.string(),
    platform: v.string(), // "tiktok" | "instagram"
    category: v.string(),
    media_type: v.string(), // "video" | "slideshow"
    cover_image_url: v.string(),
    slide_count: v.number(), // denormalized from explore_item_slides, for grid card badges
    caption: v.string(),
    hashtags: v.array(v.string()), // small fixed list per post, not unbounded growth
    creator_handle: v.string(),
    creator_avatar_url: nullableString,
    source_url: v.string(),
    view_count: v.number(),
    like_count: v.number(),
    comment_count: v.number(),
    share_count: v.number(),
    save_count: v.number(),
    is_monetized: v.number(),
    posted_at: v.string(),
    created_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_category", ["category"])
    .index("by_platform", ["platform"]),

  // Per-slide images/text for slideshow-type explore_items — a separate
  // table (not an inline array) since slide counts can grow per Convex
  // schema guidance, mirroring the post_media join-table pattern above.
  explore_item_slides: defineTable({
    explore_item_id: v.string(),
    sort_order: v.number(),
    image_url: v.string(),
    text: v.string(),
  }).index("by_item", ["explore_item_id"]),

  api_keys: defineTable({
    id: v.string(),
    workspace_id: v.string(),
    name: v.string(),
    key_prefix: v.string(),
    key_hash: v.string(),
    last4: v.string(),
    last_used_at: nullableString,
    created_at: v.string(),
    revoked_at: nullableString,
  })
    .index("by_legacy_id", ["id"])
    .index("by_hash", ["key_hash"])
    .index("by_workspace", ["workspace_id"]),

  // OAuth clients for the MCP server (lib/mcp-oauth.ts). Claude registers
  // itself here via RFC 7591 dynamic client registration the first time a user
  // adds the connector; one row per client, shared across all users who connect
  // through it. `client_secret_hash` is null for public (PKCE-only) clients.
  oauth_clients: defineTable({
    id: v.string(),
    client_id: v.string(),
    client_secret_hash: nullableString,
    client_name: v.string(),
    redirect_uris: v.array(v.string()),
    created_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_client_id", ["client_id"]),

  // Both halves of the OAuth grant lifecycle in one table, discriminated by
  // `kind`: short-lived single-use authorization codes and long-lived refresh
  // tokens. Access tokens are deliberately absent — they're stateless HMAC
  // envelopes (lib/mcp-oauth.ts) so an MCP tool call costs no database read.
  // ponytail: that means revoking a grant leaves its access token usable until
  // it expires (1h ceiling). Upgrade path if that window ever matters: store
  // access-token hashes here too and check them on each request.
  oauth_grants: defineTable({
    id: v.string(),
    kind: v.string(), // "code" | "refresh"
    token_hash: v.string(),
    client_id: v.string(),
    user_id: v.string(),
    workspace_id: v.string(),
    scope: v.string(),
    resource: v.string(),
    redirect_uri: nullableString, // codes only
    code_challenge: nullableString, // codes only (PKCE S256)
    expires_at: v.string(),
    consumed_at: nullableString,
    created_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_hash", ["token_hash"])
    .index("by_user", ["user_id"]),

  // Fixed-window request counters for the public API + MCP server. Durable
  // because the previous in-process Map gave every serverless instance its own
  // counter, so the documented per-key limit was never actually enforced.
  api_rate_windows: defineTable({
    bucket_key: v.string(), // "<key or grant id>:<epoch minute>"
    count: v.number(),
    expires_at: v.number(),
  }).index("by_bucket_key", ["bucket_key"]),

  // Workspace-supplied ("bring your own key") credentials for third-party AI
  // image providers, one row per workspace+provider. Mirrors the
  // social_accounts.credentials pattern: AES-256-GCM-encrypted JSON via
  // lib/secretbox.ts, never returned by list/get queries — only the
  // server-side resolver in lib/image-gen-keys.ts decrypts it.
  image_gen_keys: defineTable({
    id: v.string(),
    workspace_id: v.string(),
    provider: v.string(), // "openai" | "gemini" | "ark"
    credentials: v.string(),
    last4: v.string(),
    created_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_workspace", ["workspace_id"])
    .index("by_workspace_provider", ["workspace_id", "provider"]),

  teams: defineTable({
    id: v.string(),
    name: v.string(),
    creator_id: v.string(),
    workspace_id: v.string(),
    created_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_workspace", ["workspace_id"])
    .index("by_creator", ["creator_id"]),

  team_members: defineTable({
    id: v.number(),
    team_id: v.string(),
    user_id: nullableString,
    email_invited: v.string(),
    status: v.string(),
    created_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_team", ["team_id"])
    .index("by_team_email", ["team_id", "email_invited"]),

  connected_apps: defineTable({
    id: v.string(),
    user_id: v.string(),
    app_name: v.string(),
    scopes: nullableString,
    created_at: v.string(),
  }).index("by_user", ["user_id"]),

  webhook_deliveries: defineTable({
    id: v.string(),
    workspace_id: v.string(),
    event: v.string(),
    payload: v.string(),
    status: v.string(),
    attempts: v.number(),
    created_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_workspace", ["workspace_id"]),

  emails_outbox: defineTable({
    id: v.string(),
    // Registered-user sends look up the address from user_id; sends to a
    // non-user (e.g. a waitlist signup, which has no account) go straight to
    // to_email instead. Exactly one of the two is set.
    user_id: v.optional(v.string()),
    to_email: v.optional(v.string()),
    kind: v.string(),
    subject: v.string(),
    body: v.string(),
    created_at: v.string(),
  }).index("by_user", ["user_id"]),

  feedback: defineTable({
    id: v.string(),
    user_id: v.string(),
    body: v.string(),
    created_at: v.string(),
  }).index("by_user", ["user_id"]),

  password_resets: defineTable({
    token: v.string(),
    user_id: v.string(),
    expires_at: v.string(),
  })
    .index("by_token", ["token"])
    .index("by_user", ["user_id"]),

  // One rolling conversation per session_key — "user:<id>" for signed-in app
  // users, "anon:<uuid>" for anonymous marketing-site visitors.
  support_messages: defineTable({
    session_key: v.string(),
    role: v.string(), // "user" | "assistant"
    content: v.string(),
    status: v.string(), // "pending" | "complete" | "error"
    provider: nullableString,
  }).index("by_session", ["session_key"]),

  // AI "summarize & plan to recreate" output for a Trend Finder item. Cached
  // globally by content_key — generated once, reused for every future viewer.
  trend_recreations: defineTable({
    content_key: v.string(), // the trend item id, e.g. "youtube-<id>" / "bluesky-<uri>"
    status: v.string(), // "pending" | "complete" | "error"
    summary: v.string(),
    plan: v.string(),
    provider: nullableString,
    title: v.string(),
    platform: v.string(),
  }).index("by_content_key", ["content_key"]),

  leads: defineTable({
    id: v.string(),
    name: v.string(),
    email: v.string(),
    phone: nullableString,
    company: nullableString,
    message: nullableString,
    status: v.string(), // new | contacted | qualified | unqualified | converted | lost
    source: nullableString,
    page_path: nullableString,
    referrer: nullableString,
    session_key: nullableString,
    notes: nullableString,
    created_at: v.string(),
    updated_at: v.string(),
  })
    .index("by_legacy_id", ["id"])
    .index("by_email", ["email"])
    .index("by_status", ["status"]),
});
