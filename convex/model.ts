// @ts-nocheck
import type {
  GenericDatabaseReader,
  GenericDatabaseWriter,
  GenericDataModel,
} from "convex/server";
import { pickIndex } from "./pickIndex";
import schema from "./schema";

type Ctx = { db: GenericDatabaseReader<GenericDataModel> | GenericDatabaseWriter<GenericDataModel> };
type WriteCtx = { db: GenericDatabaseWriter<GenericDataModel> };
type TableName = string;

export const now = () => new Date().toISOString();

export async function byLegacyId(ctx: Ctx, table: TableName, id: string | number) {
  return await ctx.db
    .query(table as never)
    .withIndex("by_legacy_id" as never, (q) => q.eq("id" as never, id as never))
    .unique();
}

export async function nextNumericId(ctx: Ctx, table: TableName) {
  const last = await ctx.db.query(table as never).withIndex("by_legacy_id" as never).order("desc").first();
  return Number((last as { id?: number } | null)?.id ?? 0) + 1;
}

/** Rows equal to every filter, read through an index whenever the schema has one.
 *  Filters no index covers are applied after the read. */
export async function rowsWhere(ctx: Ctx, table: TableName, filters: Record<string, unknown> = {}) {
  const index = pickIndex(schema.tables[table]?.[" indexes"]() ?? [], filters);
  const query = ctx.db.query(table as never);
  const rows = await (index
    ? query.withIndex(index.indexDescriptor as never, (q) =>
        index.fields.reduce((range, field) => range.eq(field as never, filters[field] as never), q)
      )
    : query
  ).collect();
  return rows.filter((row) => Object.entries(filters).every(([key, value]) => row[key] === value));
}

export async function deleteByLegacyId(ctx: WriteCtx, table: TableName, id: string | number) {
  const doc = await byLegacyId(ctx, table, id);
  if (doc) await ctx.db.delete(doc._id);
  return !!doc;
}
