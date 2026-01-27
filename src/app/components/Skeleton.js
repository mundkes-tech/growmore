"use client";

export function Skeleton({ width = "w-full", height = "h-4" }) {
  return (
    <div className={`${width} ${height} bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded-lg animate-pulse`} />
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 flex flex-col gap-4">
      <Skeleton width="w-3/4" height="h-6" />
      <div className="space-y-2">
        <Skeleton width="w-full" height="h-3" />
        <Skeleton width="w-5/6" height="h-3" />
      </div>
      <Skeleton width="w-full" height="h-20" />
      <div className="flex gap-2">
        <Skeleton width="w-1/2" height="h-10" />
        <Skeleton width="w-1/4" height="h-10" />
      </div>
    </div>
  );
}

export function ListSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
