'use client'

import React, { useMemo } from 'react'
import { ScheduledCourse, DayOfWeek } from '../../types'
import { calculateTimetableStats } from '../../lib/api/timetableData'

interface TimetableStatsProps {
  schedule: ScheduledCourse[]
}

export default function TimetableStats({ schedule }: TimetableStatsProps) {
  const stats = useMemo(() => {
    return calculateTimetableStats(schedule)
  }, [schedule])

  const busiestDayInfo = useMemo(() => {
    let maxHours = 0
    let busiestDay: DayOfWeek | '없음' = '없음'

    Object.entries(stats.dayHours).forEach(([day, hours]) => {
      if (hours > maxHours) {
        maxHours = hours
        busiestDay = day as DayOfWeek
      }
    })

    return {
      day: busiestDay,
      hours: maxHours,
    }
  }, [stats.dayHours])

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
      {/* Total Credits */}
      <div className="p-5 rounded-2xl border border-slate-200/50 glass-card flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-200">
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">총 신청 학점</p>
          <h3 className="text-2xl font-black text-slate-800 mt-1">{stats.totalCredits}학점</h3>
        </div>
        <div className="p-3 bg-blue-50 text-brand-blue rounded-xl">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>

      {/* Total Courses */}
      <div className="p-5 rounded-2xl border border-slate-200/50 glass-card flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-200">
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">총 수강 강좌 수</p>
          <h3 className="text-2xl font-black text-slate-800 mt-1">{schedule.length}개 강좌</h3>
        </div>
        <div className="p-3 bg-emerald-50 text-emerald-500 rounded-xl">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
      </div>

      {/* Busiest Day */}
      <div className="p-5 rounded-2xl border border-slate-200/50 glass-card flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-200">
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">가장 바쁜 요일</p>
          <h3 className="text-2xl font-black text-slate-800 mt-1">
            {busiestDayInfo.day === '없음' ? '없음' : `${busiestDayInfo.day}요일`}
          </h3>
          {busiestDayInfo.day !== '없음' && (
            <p className="text-[10px] text-slate-400 font-medium mt-0.5">하루 {busiestDayInfo.hours}시간 수업</p>
          )}
        </div>
        <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>

      {/* Empty Hours */}
      <div className="p-5 rounded-2xl border border-slate-200/50 glass-card flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-200">
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">총 공강(대기) 시간</p>
          <h3 className="text-2xl font-black text-slate-800 mt-1">총 {stats.totalEmptyHours}시간</h3>
          {stats.totalEmptyHours > 0 && (
            <p className="text-[10px] text-rose-500 font-bold mt-0.5">우주공강 주의!</p>
          )}
        </div>
        <div className="p-3 bg-indigo-50 text-indigo-500 rounded-xl">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
      </div>
    </div>
  )
}
