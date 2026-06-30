import React from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-[#FFF0F5] border border-[rgba(232,130,154,0.1)] rounded-xl ${className}`}
    />
  );
}

export function SkeletonText({ lines = 1, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={`h-4 ${i === lines - 1 && lines > 1 ? "w-2/3" : "w-full"}`}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div className={`bg-white rounded-2xl p-4 border border-[rgba(232,130,154,0.1)] shadow-sm ${className}`}>
      <div className="flex gap-4">
        <Skeleton className="w-16 h-16 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2 py-1">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-1/3 mt-2" />
        </div>
      </div>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[50vh]">
      <div className="w-12 h-12 border-4 border-[#FFF0F5] border-t-[#E8829A] rounded-full animate-spin mb-4" />
      <p className="text-sm text-[#9B7B88] font-medium animate-pulse">Memuat data...</p>
    </div>
  );
}
