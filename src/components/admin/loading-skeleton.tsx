"use client";

import { Loader2 } from "lucide-react";

export function LoadingSkeleton() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-brand-accent" />
        <p className="text-sm text-gray-500">Yükleniyor...</p>
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-lg border border-gray-200 bg-white p-6">
      <div className="h-4 w-3/4 bg-gray-200 rounded mb-4" />
      <div className="h-4 w-1/2 bg-gray-200 rounded mb-2" />
      <div className="h-4 w-2/3 bg-gray-200 rounded" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="animate-pulse">
      <div className="h-10 bg-gray-100 rounded-t-lg mb-2" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-16 bg-gray-50 border-b border-gray-100 flex items-center px-4 gap-4">
          <div className="h-4 w-1/4 bg-gray-200 rounded" />
          <div className="h-4 w-1/3 bg-gray-200 rounded" />
          <div className="h-4 w-1/6 bg-gray-200 rounded" />
        </div>
      ))}
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="animate-pulse space-y-6 max-w-2xl">
      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
        <div className="h-5 w-1/4 bg-gray-200 rounded" />
        <div className="h-10 w-full bg-gray-100 rounded" />
        <div className="h-5 w-1/3 bg-gray-200 rounded" />
        <div className="h-10 w-full bg-gray-100 rounded" />
      </div>
      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
        <div className="h-5 w-1/4 bg-gray-200 rounded" />
        <div className="h-24 w-full bg-gray-100 rounded" />
      </div>
    </div>
  );
}
