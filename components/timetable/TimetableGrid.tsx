'use client'

import React from 'react'
import { DayOfWeek, ScheduledCourse } from '../../types'
import { TIMETABLE_DAYS, TIMETABLE_HOURS } from '../../lib/data/timetableConfig'

interface TimetableGridProps {
  schedule: ScheduledCourse[]
  onCellClick: (day: DayOfWeek, hour: number) => void
  onCourseClick: (course: ScheduledCourse) => void
}

export default function TimetableGrid({
  schedule,
  onCellClick,
  onCourseClick,
}: TimetableGridProps) {
  // Map day to column index (1-indexed for CSS Grid, Column 1 is hour labels, Column 2 is 월, etc.)
  const getDayColIndex = (day: DayOfWeek): number => {
    const idx = TIMETABLE_DAYS.indexOf(day)
    return idx !== -1 ? idx + 2 : 2
  }

  // Map hour to row index (1-indexed, Row 1 is day headers, Row 2 is 09:00, etc.)
  const getHourRowIndex = (hour: number): number => {
    return hour - 9 + 2
  }

  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-slate-300 bg-white shadow-lg p-5">
      {/* Grid Container */}
      <div 
        className="min-w-[900px] grid relative"
        style={{
          gridTemplateColumns: '100px repeat(7, minmax(110px, 1fr))',
          gridTemplateRows: '50px repeat(12, 80px)',
        }}
      >
        {/* Header Corner */}
        <div className="border-b border-r border-slate-300 flex items-center justify-center text-xs font-black text-slate-500 bg-slate-100/70">
          교시/시간
        </div>

        {/* Day Headers */}
        {TIMETABLE_DAYS.map((day, idx) => (
          <div
            key={day}
            className="border-b border-slate-300 flex items-center justify-center text-sm font-black text-slate-700 bg-slate-100/70"
            style={{ gridColumn: idx + 2, gridRow: 1 }}
          >
            {day}요일
          </div>
        ))}

        {/* Hour Label Column */}
        {TIMETABLE_HOURS.map((hourObj, idx) => (
          <div
            key={hourObj.hour}
            className="border-r border-slate-300 pr-3 flex flex-col items-end justify-start pt-2 text-xs font-extrabold text-slate-600 bg-slate-50/40"
            style={{ gridColumn: 1, gridRow: idx + 2 }}
          >
            <span>{hourObj.label}</span>
            <span className="text-[10px] text-slate-400 font-bold mt-0.5">{idx + 1}교시</span>
          </div>
        ))}

        {/* Background Grid Cells for Clicking */}
        {TIMETABLE_HOURS.map((hourObj, hourIdx) => {
          return TIMETABLE_DAYS.map((day, dayIdx) => {
            const hour = hourObj.hour
            return (
              <button
                key={`${day}-${hour}`}
                onClick={() => onCellClick(day, hour)}
                className="border-b border-r border-slate-300/80 hover:bg-blue-50/35 transition-colors duration-150 focus-visible:outline-none focus-visible:bg-blue-50/20 focus-visible:ring-1 focus-visible:ring-brand-blue/30 bg-white"
                style={{
                  gridColumn: dayIdx + 2,
                  gridRow: hourIdx + 2,
                  borderRight: dayIdx === TIMETABLE_DAYS.length - 1 ? 'none' : undefined,
                  borderBottom: hourIdx === TIMETABLE_HOURS.length - 1 ? 'none' : undefined,
                }}
                aria-label={`${day}요일 ${hour}시 시간 추가`}
              />
            )
          })
        })}

        {/* Scheduled Course Cards Overlay */}
        {schedule.map((sc) => {
          const colIndex = getDayColIndex(sc.dayOfWeek)
          const rowStart = getHourRowIndex(sc.startHour)
          const rowEnd = getHourRowIndex(sc.endHour)
          const themeColor = sc.color || '#3b82f6'

          return (
            <div
              key={sc.id}
              onClick={(e) => {
                e.stopPropagation()
                onCourseClick(sc)
              }}
              style={{
                gridColumnStart: colIndex,
                gridColumnEnd: colIndex + 1,
                gridRowStart: rowStart,
                gridRowEnd: rowEnd,
                backgroundColor: themeColor,
              }}

              className="absolute inset-[3px] rounded-xl p-3 text-white flex flex-col justify-between overflow-hidden shadow-md hover:shadow-xl hover:scale-[1.01] transition-all duration-200 cursor-pointer z-10 select-none group"
              title={`${sc.course.course_name} (${sc.course.professor})`}
            >

              <div className="space-y-1.5 overflow-hidden">
                <p className="font-black text-white text-xs truncate leading-snug">
                  {sc.course.course_name}
                </p>
                <p className="text-[10px] text-white/90 font-bold truncate">
                  {sc.course.professor} | {sc.course.department}
                </p>
              </div>
              <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-white/20 text-[9px] text-white/80 font-bold">
                <span>{sc.course.credit}학점</span>
                <span>{sc.startHour}시~{sc.endHour}시</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
