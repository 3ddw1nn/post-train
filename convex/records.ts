// @ts-nocheck
import { mutationGeneric as mutation, queryGeneric as query } from "convex/server";
import { v } from "convex/values";
import { byLegacyId, nextNumericId, now, rowsWhere } from "./model";

export const getByLegacyId = query({
  args: { table: v.string(), id: v.union(v.string(), v.number()) },
  handler: async (ctx, args) => await byLegacyId(ctx, args.table, args.id),
});

export const findOne = query({
  args: { table: v.string(), filters: v.any() },
  handler: async (ctx, args) => (await rowsWhere(ctx, args.table, args.filters))[0] ?? null,
});

export const list = query({
  args: { table: v.string(), filters: v.optional(v.any()) },
  handler: async (ctx, args) => await rowsWhere(ctx, args.table, args.filters),
});

export const count = query({
  args: { table: v.string(), filters: v.optional(v.any()) },
  handler: async (ctx, args) => (await rowsWhere(ctx, args.table, args.filters)).length,
});

export const insert = mutation({
  args: { table: v.string(), data: v.any() },
  handler: async (ctx, args) => await ctx.db.insert(args.table, args.data),
});

export const patchByLegacyId = mutation({
  args: { table: v.string(), id: v.union(v.string(), v.number()), patch: v.any() },
  handler: async (ctx, args) => {
    const row = await byLegacyId(ctx, args.table, args.id);
    if (!row) return null;
    await ctx.db.patch(row._id, args.patch);
    return await ctx.db.get(row._id);
  },
});

export const patchWhere = mutation({
  args: { table: v.string(), filters: v.any(), patch: v.any() },
  handler: async (ctx, args) => {
    const rows = await rowsWhere(ctx, args.table, args.filters);
    for (const row of rows) await ctx.db.patch(row._id, args.patch);
    return rows.length;
  },
});

export const deleteByLegacyId = mutation({
  args: { table: v.string(), id: v.union(v.string(), v.number()) },
  handler: async (ctx, args) => {
    const row = await byLegacyId(ctx, args.table, args.id);
    if (!row) return false;
    await ctx.db.delete(row._id);
    return true;
  },
});

export const deleteWhere = mutation({
  args: { table: v.string(), filters: v.any() },
  handler: async (ctx, args) => {
    const rows = await rowsWhere(ctx, args.table, args.filters);
    for (const row of rows) await ctx.db.delete(row._id);
    return rows.length;
  },
});

export const nextNumberId = query({
  args: { table: v.string() },
  handler: async (ctx, args) => await nextNumericId(ctx, args.table),
});

export const enqueueEmail = mutation({
  args: {
    id: v.string(),
    user_id: v.optional(v.string()),
    to_email: v.optional(v.string()),
    kind: v.string(),
    subject: v.string(),
    body: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("emails_outbox", { ...args, created_at: now() });
  },
});
