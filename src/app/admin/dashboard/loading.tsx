import { CardSkeleton } from "@/components/admin/loading-skeleton";

export default function DashboardLoading() {
  return (
    <div>
      <div className="h-8 w-32 bg-gray-200 rounded animate-pulse mb-8" />
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}
