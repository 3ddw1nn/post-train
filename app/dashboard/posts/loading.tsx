import { GallerySkeleton, SkeletonBlock } from "@/components/skeleton";

export default function PostsLoading() {
  return (
    <div className="fade-up">
      <h1 className="text-3xl font-bold">Posts</h1>
      <SkeletonBlock className="mt-2 h-4 w-64 max-w-full" />
      <SkeletonBlock className="mb-10 mt-6 h-10 w-full !rounded-full" />
      <GallerySkeleton />
    </div>
  );
}
