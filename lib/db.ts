import { mkdirSync } from "node:fs";
import path from "node:path";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

export const DATA_DIR = path.join(process.cwd(), ".data");
export const MEDIA_DIR = path.join(DATA_DIR, "media");

const convexGlobal = globalThis as unknown as { __ptConvex?: ConvexHttpClient };

function getConvexClient(): ConvexHttpClient {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) {
    throw new Error("NEXT_PUBLIC_CONVEX_URL is not set. Run `npx convex dev` or configure your Convex deployment.");
  }
  if (!convexGlobal.__ptConvex) {
    convexGlobal.__ptConvex = new ConvexHttpClient(url);
  }
  return convexGlobal.__ptConvex;
}

/** Convex queries occasionally fail with a generic "Server Error" under bursts of
 *  concurrent page loads — this app currently points at Convex's free dev
 *  deployment for production traffic (see docs/TODO.md's Convex-to-production
 *  item), which has lower throughput headroom than a real production deployment.
 *  Retrying a read is always safe, so a couple of attempts turns a transient
 *  blip into a non-event instead of a broken page — same idea as fetchR2's
 *  retry in lib/r2.ts. Mutations aren't retried this way: a lost response after
 *  a write that actually succeeded would double it. */
async function retryTransient<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await fn();
    } catch (e) {
      lastError = e;
      if (attempt < attempts - 1) await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
    }
  }
  throw lastError;
}

/** Convex refuses any call without this secret — see convex/secured.ts. */
async function signed<T>(args: Record<string, unknown>, call: (args: never) => Promise<unknown>): Promise<T> {
  const secret = process.env.PT_CONVEX_SECRET;
  if (!secret) throw new Error("PT_CONVEX_SECRET is not set. It must match the value set in Convex.");
  try {
    return (await call({ ...args, server_secret: secret } as never)) as T;
  } catch (e) {
    // Convex prints the arguments in validation errors, and some routes show
    // error messages to users.
    if (e instanceof Error) {
      e.message = e.message.replaceAll(secret, "[secret]");
      e.stack = e.stack?.replaceAll(secret, "[secret]");
    }
    throw e;
  }
}

export async function convexQuery<T>(fn: unknown, args: Record<string, unknown> = {}) {
  return await retryTransient(() => signed<T>(args, (a) => getConvexClient().query(fn as never, a)));
}

export async function convexMutation<T>(fn: unknown, args: Record<string, unknown> = {}) {
  return await signed<T>(args, (a) => getConvexClient().mutation(fn as never, a));
}

export async function recordById<T>(table: string, id: string | number): Promise<T | null> {
  return await convexQuery<T | null>(api.records.getByLegacyId, { table, id });
}

export async function findRecord<T>(
  table: string,
  filters: Record<string, unknown>
): Promise<T | null> {
  return await convexQuery<T | null>(api.records.findOne, { table, filters });
}

export async function listRecords<T>(
  table: string,
  filters?: Record<string, unknown>
): Promise<T[]> {
  return await convexQuery<T[]>(api.records.list, { table, ...(filters ? { filters } : {}) });
}

export async function insertRecord(table: string, data: Record<string, unknown>) {
  return await convexMutation(api.records.insert, { table, data });
}

export async function patchRecord<T>(
  table: string,
  id: string | number,
  patch: Record<string, unknown>
): Promise<T | null> {
  return await convexMutation<T | null>(api.records.patchByLegacyId, { table, id, patch });
}

export async function patchRecords(
  table: string,
  filters: Record<string, unknown>,
  patch: Record<string, unknown>
): Promise<number> {
  return await convexMutation<number>(api.records.patchWhere, { table, filters, patch });
}

export async function deleteRecord(table: string, id: string | number): Promise<boolean> {
  return await convexMutation<boolean>(api.records.deleteByLegacyId, { table, id });
}

export async function deleteRecords(
  table: string,
  filters: Record<string, unknown>
): Promise<number> {
  return await convexMutation<number>(api.records.deleteWhere, { table, filters });
}

export async function nextNumberId(table: string): Promise<number> {
  return await convexQuery<number>(api.records.nextNumberId, { table });
}

export function ensureMediaDir() {
  mkdirSync(MEDIA_DIR, { recursive: true });
}

export const now = () => new Date().toISOString();
export const uid = () => crypto.randomUUID();
