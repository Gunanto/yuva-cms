import { LoadingSkeleton } from "@/components/admin/loading-skeleton";

export default function NavigationSettingsLoading() {
  return (
    <div>
      <div className="h-8 w-48 bg-gray-200 rounded animate-pulse mb-8" />
      <LoadingSkeleton />
    </div>
  );
}
