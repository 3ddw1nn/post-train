type TableIndex = { indexDescriptor: string; fields: string[] };

/** The longest index whose every field has an equality filter, or null when only
 *  a full scan can answer. Partially matched indexes are skipped on purpose:
 *  their extra fields would change row order, and callers rely on creation order. */
export function pickIndex(indexes: TableIndex[], filters: Record<string, unknown>): TableIndex | null {
  let best: TableIndex | null = null;
  for (const index of indexes) {
    if (!index.fields.every((field) => filters[field] !== undefined)) continue;
    if (!best || index.fields.length > best.fields.length) best = index;
  }
  return best;
}
