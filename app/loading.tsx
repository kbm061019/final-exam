'use client'

import React from 'react'
import {
  SkeletonPulse,
  StatCardSkeleton,
  ChartSkeleton,
  TableSkeleton,
} from '../components/LoadingSkeleton'

export default function Loading() {
  return (
    <div className="flex flex-col md:flex-row min-h-screen w-full relative bg-slate-50/50">
      {/* 1. Mobile Header bar mock */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white/95 border-b border-slate-200/50 sticky top-0 z-40 backdrop-blur-md">
        <SkeletonPulse className="h-5 w-28" />
        <SkeletonPulse className="h-9 w-9 rounded-xl" />
      </div>

      {/* 2. Sidebar section mock */}
      <div className="hidden md:block w-72 shrink-0 border-r border-slate-200/50 p-4">
        <div className="h-[calc(100vh-8rem)] rounded-2xl border border-slate-200/50 glass-panel flex flex-col p-4 space-y-4">
          <SkeletonPulse className="h-10 w-full" />
          <div className="flex-1 space-y-3 overflow-hidden">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <SkeletonPulse className="h-5 w-3/4" />
                <div className="pl-4 space-y-1">
                  <SkeletonPulse className="h-3 w-1/2" />
                  <SkeletonPulse className="h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Navigation Breadcrumb mock */}
        <div className="p-4 pb-0">
          <div className="w-full py-4 px-4 rounded-xl border border-slate-200/40 glass-panel">
            <SkeletonPulse className="h-4 w-40" />
          </div>
        </div>

        <main className="p-4 md:p-6 flex-1 space-y-6">
          {/* Header Title with AI Analysis Button mock */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/50 pb-4">
            <div className="space-y-2">
              <SkeletonPulse className="h-7 w-64" />
              <SkeletonPulse className="h-4 w-96" />
            </div>
            <div className="flex items-center gap-3">
              <SkeletonPulse className="h-10 w-32 rounded-xl" />
              <SkeletonPulse className="h-7 w-28 rounded-xl" />
            </div>
          </div>

          {/* Stats Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <ChartSkeleton title="교과목 이수구분 비율" subtitle="전공 및 교양 개설 비율 분석" />
            <div className="space-y-6">
              <ChartSkeleton title="수업 운영 방법 분석" subtitle="대면 및 비대면 강좌 비중" />
            </div>
          </div>

          {/* Table Area Mock */}
          <div className="mt-6">
            <TableSkeleton rows={5} />
          </div>
        </main>
      </div>
    </div>
  )
}
