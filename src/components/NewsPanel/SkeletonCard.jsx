import React from 'react';

export default function SkeletonCard() {
  return (
    <div className="rounded-2xl bg-white/3 border border-white/8 overflow-hidden">
      {/* Image placeholder */}
      <div className="h-44 bg-white/6 skeleton-pulse" />
      <div className="p-4 space-y-3">
        {/* Source + date */}
        <div className="flex gap-2">
          <div className="h-3 w-20 rounded-full bg-white/10 skeleton-pulse" />
          <div className="h-3 w-16 rounded-full bg-white/6  skeleton-pulse" />
        </div>
        {/* Title lines */}
        <div className="h-4 w-full  rounded-full bg-white/10 skeleton-pulse" />
        <div className="h-4 w-4/5   rounded-full bg-white/8  skeleton-pulse" />
        {/* Description lines */}
        <div className="h-3 w-full  rounded-full bg-white/6  skeleton-pulse" />
        <div className="h-3 w-11/12 rounded-full bg-white/5  skeleton-pulse" />
        <div className="h-3 w-3/4   rounded-full bg-white/4  skeleton-pulse" />
        {/* Button */}
        <div className="h-8 w-24 rounded-xl bg-white/8 skeleton-pulse mt-2" />
      </div>
    </div>
  );
}
