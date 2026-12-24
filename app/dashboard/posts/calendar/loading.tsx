"use client";

import { useSearchParams } from "next/navigation";
import { CalendarGridSkeleton } from "./calendar-grid-skeleton";

export default function CalendarLoading() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view") === "month" ? "month" : "week";

  return (
    <div className="fade-up lg:relative lg:left-1/2 lg:w-[calc(100vw-var(--pt-sidebar-width,232px)-4rem)] lg:max-w-[1500px] lg:-translate-x-1/2">
      <h1 className="text-3xl font-bold">Calendar</h1>
      <div className="card mt-5 overflow-hidden">
        <CalendarGridSkeleton view={view} />
      </div>
    </div>
  );
}
