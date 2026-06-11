'use client'

import React from 'react'
import StatCard from './StatCard'
import { Statistics } from '../types'

interface StatsOverviewProps {
  stats: Statistics
}

function StatsOverview({ stats }: StatsOverviewProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
      {/* 1. 총 강좌수 */}
      <StatCard
        title="총 강좌 수"
        value={stats.totalCourses}
        subtitle="개설된 전체 강좌 개수"
        suffix="개"
        colorClass="text-blue-600"
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
            />
          </svg>
        }
      />

      {/* 2. 총 수강인원 */}
      <StatCard
        title="총 수강 인원"
        value={stats.totalEnrolled}
        subtitle="수강 신청을 완료한 학생 수"
        suffix="명"
        colorClass="text-emerald-600"
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.97 5.97 0 00-.75-2.906m-.75 2.906a30.12 30.12 0 01-11 0m0 0a5.97 5.97 0 01-.75-2.906m0 2.906l.01.038c-.025-.219-.038-.441-.038-.666a11.944 11.944 0 01-5.963-1.584c-.033-.219-.037-.442-.037-.666 0-.329.026-.653.078-.97m1.424 0a3.001 3.001 0 014.5-2.72m-4.5 2.72c-.052-.317-.078-.641-.078-.97a1.002 1.002 0 00-.741-.969c-.832-.208-1.503-.76-1.848-1.488a1 1 0 00-.987-.582C.75 8.719.5 8.012.5 7.27a6.012 6.012 0 016-6 6.012 6.012 0 016 6c0 .741-.25 1.448-.68 1.96a1 1 0 00-.987.581c-.345.728-1.016 1.28-1.848 1.488a1 1 0 00-.741.97c0 .328-.026.652-.078.969m0 0a3.001 3.001 0 004.5 2.72m0 0a5.97 5.97 0 01-.75 2.906m-5.25-5.625A3 3 0 1112 3a3 3 0 010 6zm0 0a3.001 3.001 0 003.541 2.72m-3.541-2.72v-1.5m3.541 4.22h.008v.008h-.008v-.008z"
            />
          </svg>
        }
      />

      {/* 3. 평균 수강률 */}
      <StatCard
        title="평균 수강률"
        value={stats.avgEnrollmentRate}
        subtitle="정원 대비 수강 신청율"
        suffix="%"
        colorClass="text-amber-600"
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z"
            />
          </svg>
        }
      />

      {/* 4. 원어 강의 비율 */}
      <StatCard
        title="원어 강의 비율"
        value={stats.foreignLanguageRate}
        subtitle="영어/원어 매체 수업 비중"
        suffix="%"
        colorClass="text-violet-600"
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-.778.099-1.533.284-2.253"
            />
          </svg>
        }
      />
    </div>
  )
}

export default React.memo(StatsOverview)
