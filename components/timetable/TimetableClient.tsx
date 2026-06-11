'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { DayOfWeek, ScheduledCourse, Course, ScheduleConflict } from '../../types'
import { COURSE_COLORS } from '../../lib/data/timetableConfig'
import { checkScheduleConflict, parseTimeSlot } from '../../lib/api/timetableData'
import TimetableGrid from '../../components/timetable/TimetableGrid'
import TimetableStats from '../../components/timetable/TimetableStats'
import TimetableAnalysisButton from '../../components/timetable/TimetableAnalysisButton'
import CourseSelectionModal from '../../components/timetable/CourseSelectionModal'
import ConflictWarning from '../../components/timetable/ConflictWarning'
import { collegeStructure } from '../../lib/data/collegeStructure'

interface TimetableClientProps {
  allCourses: Course[]
}

export default function TimetableClient({ allCourses }: TimetableClientProps) {
  const [schedule, setSchedule] = useState<ScheduledCourse[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('월')
  const [selectedHour, setSelectedHour] = useState<number>(9)
  const [selectedCollege, setSelectedCollege] = useState<string | undefined>(undefined)
  const [selectedDepartment, setSelectedDepartment] = useState<string | undefined>(undefined)

  // Conflict warning states
  const [showConflictWarning, setShowConflictWarning] = useState(false)
  const [activeConflict, setActiveConflict] = useState<ScheduleConflict | null>(null)
  const [pendingCourse, setPendingCourse] = useState<Course | null>(null)

  // Get departments belonging to the selected college for pre-filtering
  const mainAvailableDepartments = React.useMemo(() => {
    if (!selectedCollege) return []
    const matched = collegeStructure.find((c) => c.name === selectedCollege)
    return matched ? matched.departments : []
  }, [selectedCollege])

  // Load schedule from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('inu-timetable-schedule')
      if (saved) {
        setSchedule(JSON.parse(saved))
      }
    } catch (error) {
      console.error('Failed to load timetable from localStorage:', error)
    }
  }, [])

  // Cell click handler: open modal to add course
  const handleCellClick = (day: DayOfWeek, hour: number) => {
    setSelectedDay(day)
    setSelectedHour(hour)
    setIsModalOpen(true)
  }

  // Course select handler inside modal
  const handleAddCourse = (course: Course) => {
    const cleanSlot = course.time_slot ? `(${course.time_slot.replace('교시', '')})` : ''
    const parsed = parseTimeSlot(cleanSlot)
    
    // Assign a color
    const color = COURSE_COLORS[schedule.length % COURSE_COLORS.length]

    // Create the scheduled course object
    const newCourseItem: ScheduledCourse = {
      id: `${course.id}-${selectedDay}`,
      course,
      dayOfWeek: selectedDay,
      startHour: parsed.startHour,
      endHour: parsed.endHour,
      color,
    }

    // 2. Check for conflicts
    const conflict = checkScheduleConflict(schedule, newCourseItem)
    if (conflict) {
      setPendingCourse(course)
      setActiveConflict(conflict)
      setShowConflictWarning(true)
      return
    }

    // 3. Add to schedule
    const updatedSchedule = [...schedule, newCourseItem]
    setSchedule(updatedSchedule)
    localStorage.setItem('inu-timetable-schedule', JSON.stringify(updatedSchedule))
    setIsModalOpen(false)
  }

  // Replace existing conflicting course with new one
  const handleReplaceCourse = () => {
    if (!activeConflict || !pendingCourse) return

    // Remove the conflicting course (course1) from schedule
    const cleanedSchedule = schedule.filter((item) => item.id !== activeConflict.course1.id)

    // Parse pending course
    const cleanSlot = pendingCourse.time_slot ? `(${pendingCourse.time_slot.replace('교시', '')})` : ''
    const parsed = parseTimeSlot(cleanSlot)
    const color = activeConflict.course1.color || COURSE_COLORS[cleanedSchedule.length % COURSE_COLORS.length]

    const newCourseItem: ScheduledCourse = {
      id: `${pendingCourse.id}-${selectedDay}`,
      course: pendingCourse,
      dayOfWeek: selectedDay,
      startHour: parsed.startHour,
      endHour: parsed.endHour,
      color,
    }

    const updatedSchedule = [...cleanedSchedule, newCourseItem]
    setSchedule(updatedSchedule)
    localStorage.setItem('inu-timetable-schedule', JSON.stringify(updatedSchedule))

    // Reset conflict flow
    setShowConflictWarning(false)
    setActiveConflict(null)
    setPendingCourse(null)
    setIsModalOpen(false)
  }

  // Course card click: delete options
  const handleCourseClick = (scheduledCourse: ScheduledCourse) => {
    const confirmDelete = window.confirm(
      `[${scheduledCourse.course.course_name}] 강좌를 시간표에서 삭제하시겠습니까?`
    )
    if (confirmDelete) {
      const updatedSchedule = schedule.filter((item) => item.id !== scheduledCourse.id)
      setSchedule(updatedSchedule)
      localStorage.setItem('inu-timetable-schedule', JSON.stringify(updatedSchedule))
    }
  }

  // Save timetable explicitly
  const handleSaveTimetable = () => {
    try {
      localStorage.setItem('inu-timetable-schedule', JSON.stringify(schedule))
      alert('시간표가 저장되었습니다.')
    } catch (error) {
      console.error(error)
      alert('저장 도중 오류가 발생했습니다.')
    }
  }

  // Clear all schedule
  const handleClearTimetable = () => {
    const confirmClear = window.confirm('시간표를 전체 초기화하시겠습니까?')
    if (confirmClear) {
      setSchedule([])
      localStorage.removeItem('inu-timetable-schedule')
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 pb-12 font-sans">
      {/* Navigation Bar */}
      <nav className="bg-white/80 border-b border-slate-200/50 sticky top-0 z-30 backdrop-blur-md px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand-blue bg-slate-100 hover:bg-blue-50 px-3 py-2 rounded-xl transition-all duration-200"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              대시보드로 돌아가기
            </Link>
            <span className="h-4 w-px bg-slate-200"></span>
            <span className="text-sm font-black text-slate-800 tracking-tight">
              인천대학교 시간표 작성기
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleClearTimetable}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-100/80 text-slate-600 font-bold text-xs rounded-xl transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
            >
              전체 초기화
            </button>
            <button
              onClick={handleSaveTimetable}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow-sm transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700"
            >
              기기 저장
            </button>
            <TimetableAnalysisButton schedule={schedule} />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6 w-full space-y-6 flex-1">
        {/* Header Title */}
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">나의 학업 시간표</h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">
            2026학년도 1학기 개설 과목 데이터를 기반으로 나만의 예비 시간표를 설계해보세요.
          </p>
        </div>

        {/* Timetable Statistics */}
        <TimetableStats schedule={schedule} />

        {/* 대학/학과 선선택 필터링 드롭다운 */}
        <div className="bg-white border border-slate-300 rounded-2xl p-5 shadow-md flex flex-col sm:flex-row items-center gap-4">
          <div className="flex-1 w-full space-y-1.5">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider">기본 단과대학 선택 (프리필터)</label>
            <select
              value={selectedCollege || '전체'}
              onChange={(e) => {
                const val = e.target.value
                setSelectedCollege(val === '전체' ? undefined : val)
                setSelectedDepartment(undefined)
              }}
              className="w-full text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/30 cursor-pointer transition-all duration-150"
            >
              <option value="전체">전체 단과대학 (기본값)</option>
              {collegeStructure.map((col) => (
                <option key={col.id} value={col.name}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 w-full space-y-1.5">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider">기본 학과(부) 선택 (프리필터)</label>
            <select
              value={selectedDepartment || '전체'}
              onChange={(e) => {
                const val = e.target.value
                setSelectedDepartment(val === '전체' ? undefined : val)
              }}
              disabled={!selectedCollege}
              className="w-full text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/30 cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-all duration-150"
            >
              <option value="전체">전체 학과(부)</option>
              {mainAvailableDepartments.map((dept) => (
                <option key={dept.id} value={dept.name}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Timetable Calendar Grid */}
        <div className="bg-white rounded-2xl p-2 border border-slate-300 shadow-sm">
          <TimetableGrid
            schedule={schedule}
            onCellClick={handleCellClick}
            onCourseClick={handleCourseClick}
          />
        </div>
      </main>

      {/* Course Selection Modal overlay */}
      <CourseSelectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        day={selectedDay}
        hour={selectedHour}
        selectedCollege={selectedCollege}
        selectedDepartment={selectedDepartment}
        allCourses={allCourses} // Passed down for in-memory filtering
        onCourseSelect={handleAddCourse}
      />

      {/* Conflict Warning dialog modal */}
      <ConflictWarning
        isOpen={showConflictWarning}
        onClose={() => {
          setShowConflictWarning(false)
          setActiveConflict(null)
          setPendingCourse(null)
        }}
        conflict={activeConflict}
        onReplace={handleReplaceCourse}
      />
    </div>
  )
}
