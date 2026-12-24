import { avatarDownloadUrl } from "@/lib/avatars";

// Our own copy of a connected account's profile picture (lib/avatars.ts).
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const url = await avatarDownloadUrl((await ctx.params).id);
  if (!url) return new Response("Not found", { status: 404 });
  // Shorter than the hour the signed link lasts.
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, max-age=1800" } });
}
