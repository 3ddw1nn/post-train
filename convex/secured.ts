// The only place public Convex functions are built. Convex exposes every query and
// mutation to the internet, and this app has no Convex login: users are checked in
// Next.js, which then calls Convex with user and workspace ids it has verified. So
// each call must prove it comes from our own server by sending PT_CONVEX_SECRET
// (added in lib/db.ts). `npm run check:convex-lock` fails if a file goes around this.
import { ConvexError, v } from "convex/values";
import { mutation as publicMutation, query as publicQuery } from "./_generated/server";

function sameSecret(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function assertServer(secret: string | undefined) {
  // Rollout only: lets a site version that predates the secret keep working.
  if (process.env.PT_CONVEX_ALLOW_UNSIGNED === "1") return;
  const expected = process.env.PT_CONVEX_SECRET;
  if (!expected || !secret || !sameSecret(secret, expected)) throw new ConvexError("Unauthorized");
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const secured = (build: any) => (def: any) =>
  build({
    ...def,
    args: { ...def.args, server_secret: v.optional(v.string()) },
    // Removed before the handler runs: several handlers insert `args` as a row.
    handler: async (ctx: any, { server_secret, ...args }: any) => {
      assertServer(server_secret);
      return await def.handler(ctx, args);
    },
  });

export const query = secured(publicQuery) as typeof publicQuery;
export const mutation = secured(publicMutation) as typeof publicMutation;
