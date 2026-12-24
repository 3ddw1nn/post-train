const PLAN_ORDER = [["beta", "Free testers"], ["free", "No plan"], ["creator", "Creator"], ["growth", "Growth"], ["pro", "Pro"]];

export function PlanMixBars({ counts, total }: { counts: Map<string, number>; total: number }) {
  return (
    <div className="mt-3 flex flex-col gap-2.5">
      {PLAN_ORDER.map(([key, label]) => {
        const count = counts.get(key) ?? 0;
        const pct = total > 0 ? (count / total) * 100 : 0;
        return (
          <div key={key} className="flex items-center gap-3">
            <span className="w-24 shrink-0 text-xs font-semibold text-ink">{label}</span>
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-page">
              <div className="h-full rounded-full bg-ink" style={{ width: `${Math.max(pct, count > 0 ? 2 : 0)}%` }} />
            </div>
            <span className="w-6 shrink-0 text-right text-xs font-semibold tabular-nums text-muted">{count}</span>
          </div>
        );
      })}
    </div>
  );
}
