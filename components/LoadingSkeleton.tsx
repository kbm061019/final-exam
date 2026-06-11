'use client'

import React from 'react'

// Base shimmer pulse block
export function SkeletonPulse({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-slate-200/60 rounded-xl ${className}`} />
  )
}

// 1. Stat Card Skeleton
export function StatCardSkeleton() {
  return (
    <div className="p-6 rounded-2xl border border-slate-200/40 glass-panel flex items-center justify-between">
      <div className="space-y-2.5 flex-1">
        <SkeletonPulse className="h-4 w-24" />
        <SkeletonPulse className="h-8 w-32" />
        <SkeletonPulse className="h-3.5 w-40" />
      </div>
      <SkeletonPulse className="w-12 h-12 rounded-2xl shrink-0" />
    </div>
  )
}

// 2. Chart Box Skeleton
export function ChartSkeleton({ title = '차트 분석', subtitle = '데이터 로딩 중...' }: { title?: string; subtitle?: string }) {
  return (
    <div className="p-6 rounded-2xl border border-slate-200/40 glass-panel w-full space-y-4">
      <div>
        <h3 className="text-lg font-bold text-slate-800 tracking-tight">{title}</h3>
        <p className="text-xs text-slate-400 font-medium">{subtitle}</p>
      </div>
      <div className="h-64 w-full flex items-end justify-between gap-3 px-2 pt-8">
        <SkeletonPulse className="h-1/3 w-full" />
        <SkeletonPulse className="h-2/3 w-full" />
        <SkeletonPulse className="h-1/2 w-full" />
        <SkeletonPulse className="h-4/5 w-full" />
        <SkeletonPulse className="h-3/5 w-full" />
        <SkeletonPulse className="h-full w-full" />
      </div>
    </div>
  )
}

// 3. Table Skeleton
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="w-full p-6 rounded-2xl border border-slate-200/40 glass-panel space-y-4">
      <div className="flex justify-between items-center">
        <div className="space-y-1.5">
          <SkeletonPulse className="h-5 w-48" />
          <SkeletonPulse className="h-3 w-32" />
        </div>
        <SkeletonPulse className="h-10 w-48 rounded-xl" />
      </div>

      <div className="w-full overflow-hidden rounded-xl border border-slate-100 bg-white/40">
        {/* Table Header mock */}
        <div className="bg-slate-50/70 border-b border-slate-200/60 p-4 flex gap-4">
          <SkeletonPulse className="h-4 w-1/4" />
          <SkeletonPulse className="h-4 w-1/6" />
          <SkeletonPulse className="h-4 w-1/6" />
          <SkeletonPulse className="h-4 w-1/6" />
          <SkeletonPulse className="h-4 w-1/6" />
        </div>
        {/* Table Rows mock */}
        <div className="divide-y divide-slate-100">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="p-4 flex gap-4 items-center">
              <SkeletonPulse className="h-5 w-1/4" />
              <SkeletonPulse className="h-5 w-1/6" />
              <SkeletonPulse className="h-5 w-1/6" />
              <SkeletonPulse className="h-5 w-1/6" />
              <SkeletonPulse className="h-5 w-1/6" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
