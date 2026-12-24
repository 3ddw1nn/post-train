import { SkeletonBlock } from "@/components/skeleton";

export default function ToolsLoading() {
  return (
    <div className="fade-up">
      <h1 className="text-3xl font-bold">Tools</h1>
      <p className="mt-1 text-sm text-muted">Small helpers for the fiddly parts of posting.</p>
      <div className="mt-20 grid gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i}>
            <SkeletonBlock className="h-44 !rounded-2xl" />
            <SkeletonBlock className="mt-3 h-4 w-2/3" />
            <SkeletonBlock className="mt-2 h-3 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
