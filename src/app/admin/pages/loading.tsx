import { TableSkeleton } from "@/components/admin/loading-skeleton";

export default function PagesLoading() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
        <div className="h-10 w-32 bg-gray-200 rounded animate-pulse" />
      </div>
      <TableSkeleton rows={5} />
    </div>
  );
}
