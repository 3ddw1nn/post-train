import { SkeletonBlock } from "@/components/skeleton";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarGridSkeleton({ view }: { view: "month" | "week" }) {
  const cellCount = view === "week" ? 7 : 42;
  const cellHeight = view === "week" ? "sm:min-h-[60vh]" : "min-h-[128px]";

  return (
    <>
      <div className={`grid-cols-7 border-b border-line bg-page/50 ${view === "month" ? "grid" : "hidden sm:grid"}`}>
        {DAY_LABELS.map((day) => (
          <div key={day} className="px-2 py-2 text-center text-xs font-bold text-muted">
            {day}
          </div>
        ))}
      </div>
      <div className={`grid ${view === "week" ? "sm:min-h-[60vh] sm:grid-cols-7" : "grid-cols-7"}`}>
        {Array.from({ length: cellCount }).map((_, index) => (
          <div
            key={index}
            className={`${cellHeight} border-b border-r border-line p-1.5 ${
              view === "month" && (index < 3 || index > 34) ? "bg-page/40" : "bg-surface"
            }`}
          >
            <SkeletonBlock className="h-6 w-6 rounded-full" />
            {index % 5 === 0 ? (
              <div className="mt-2 flex flex-col gap-1">
                <SkeletonBlock className="h-7 w-full" />
                <SkeletonBlock className="h-7 w-4/5" />
              </div>
            ) : (
              <SkeletonBlock className="mx-auto mt-3 h-3 w-12" />
            )}
          </div>
        ))}
      </div>
    </>
  );
}
