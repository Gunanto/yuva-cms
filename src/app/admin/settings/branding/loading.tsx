import { FormSkeleton } from "@/components/admin/loading-skeleton";

export default function BrandingSettingsLoading() {
  return (
    <div>
      <div className="h-8 w-40 bg-gray-200 rounded animate-pulse mb-8" />
      <FormSkeleton />
    </div>
  );
}
