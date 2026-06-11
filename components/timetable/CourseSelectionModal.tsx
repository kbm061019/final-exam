'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { DayOfWeek, Course } from '../../types'
import { collegeStructure } from '../../lib/data/collegeStructure'
import { parseTimeSlot } from '../../lib/api/timetableData'

interface CourseSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  day: DayOfWeek
  hour: number
  selectedCollege?: string
  selectedDepartment?: string
  allCourses: Course[]
  onCourseSelect: (course: Course) => void
}

export default function CourseSelectionModal({
  isOpen,
  onClose,
  day,
  hour,
  selectedCollege,
  selectedDepartment,
  allCourses = [],
  onCourseSelect,
}: CourseSelectionModalProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [collegeFilter, setCollegeFilter] = useState<string>('전체')
  const [departmentFilter, setDepartmentFilter] = useState<string>('전체')
  const [yearFilter, setYearFilter] = useState<string>('전체')
  const [includeGeneral, setIncludeGeneral] = useState(true)

  // Initialize filters when modal opens
  useEffect(() => {
    if (isOpen) {
      setCollegeFilter(selectedCollege || '전체')
      setDepartmentFilter(selectedDepartment || '전체')
      setYearFilter('전체')
      setSearchQuery('')
      setIncludeGeneral(true)
    }
  }, [isOpen, selectedCollege, selectedDepartment])

  // Get departments belonging to the selected college
  const availableDepartments = useMemo(() => {
    const matched = collegeStructure.find((c) => c.name === collegeFilter)
    return matched ? matched.departments : []
  }, [collegeFilter])

  // Filter courses in-memory
  const filteredCourses = useMemo(() => {
    if (!isOpen) return []

    // 1. Filter by day and hour crossing check
    let matchedCourses = allCourses.filter(c => {
      // Reconstruct or use mapped timeslots
      const cleanSlot = c.time_slot ? `(${c.time_slot.replace('교시', '')})` : ''
      const parsed = parseTimeSlot(cleanSlot)
      
      // Check if day matches
      if (c.day_of_week !== day) return false
      
      // Filter strictly by the START time of the course matching the clicked hour.
      // e.g. If 9시 cell is clicked, match courses starting at 9:00 or 9:30 (9 <= startHour < 10)
      return parsed.startHour >= hour && parsed.startHour < hour + 1
    })


    // 2. Filter by college & department with general education logic
    matchedCourses = matchedCourses.filter(c => {
      const isGeneral = c.college === '기초교육원' || c.department === '교양'

      // Check if it matches the general education option first
      if (includeGeneral && isGeneral) {
        return true
      }

      // Apply college filter
      if (collegeFilter !== '전체') {
        if (c.college !== collegeFilter) {
          return false
        }
      }

      // Apply department filter
      if (departmentFilter !== '전체') {
        if (c.department !== departmentFilter) {
          return false
        }
      }

      // If general education is NOT checked and this course IS a general education course, hide it
      if (!includeGeneral && isGeneral) {
        return false
      }

      return true
    })

    // 3. Filter by student year (grade)
    if (yearFilter !== '전체') {
      matchedCourses = matchedCourses.filter(c => {
        if (!c.year) return false
        
        // E.g. c.year is "1", "2", "3", "4" or "전학년"
        // If yearFilter is "1", it should match courses with year "1" or "전학년" (or contains "1")
        const courseYear = String(c.year)
        if (courseYear.includes('전학년') || courseYear.includes('공통')) {
          return true
        }
        return courseYear.includes(yearFilter)
      })
    }

    // 4. Search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      matchedCourses = matchedCourses.filter(
        (c) =>
          c.course_name.toLowerCase().includes(query) ||
          c.professor.toLowerCase().includes(query) ||
          c.course_code.toLowerCase().includes(query)
      )
    }

    return matchedCourses
  }, [isOpen, allCourses, day, hour, collegeFilter, departmentFilter, yearFilter, includeGeneral, searchQuery])


  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className="relative bg-white/95 border border-slate-200/50 shadow-2xl rounded-2xl w-full max-w-4xl max-h-[80vh] flex flex-col overflow-hidden font-sans glass-card">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">

          <div>
            <h3 className="text-lg font-bold text-slate-800">강좌 추가</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {day}요일 {hour}시 시간대 개설 과목 목록
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="모달 닫기"
            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors duration-150 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Filters Panel */}
        <div className="p-4 bg-slate-50/50 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-4">
          {/* College Dropdown */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-400">단과대학 필터</label>
            <select
              value={collegeFilter}
              onChange={(e) => {
                setCollegeFilter(e.target.value)
                setDepartmentFilter('전체')
              }}
              className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200/60 rounded-xl px-3 py-2.5 focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/30 transition-all duration-150 cursor-pointer"
            >
              <option value="전체">전체 대학</option>
              {collegeStructure.map((col) => (
                <option key={col.id} value={col.name}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>

          {/* Department Dropdown */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-400">학과(부) 필터</label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              disabled={collegeFilter === '전체'}
              className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200/60 rounded-xl px-3 py-2.5 focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/30 transition-all duration-150 cursor-pointer disabled:bg-slate-100/50 disabled:text-slate-400 disabled:cursor-not-allowed"
            >
              <option value="전체">전체 학과(부)</option>
              {availableDepartments.map((dept) => (
                <option key={dept.id} value={dept.name}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Student Year (Grade) Dropdown */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-400">학년 필터</label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200/60 rounded-xl px-3 py-2.5 focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/30 transition-all duration-150 cursor-pointer"
            >
              <option value="전체">전체 학년</option>
              <option value="1">1학년</option>
              <option value="2">2학년</option>
              <option value="3">3학년</option>
              <option value="4">4학년</option>
            </select>
          </div>

          {/* Search Input */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-400">강좌 검색</label>
            <div className="relative">
              <input
                type="text"
                placeholder="과목명, 교수명 검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-white border border-slate-200/60 rounded-xl pl-8 pr-3 py-2.5 focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/30 transition-all duration-150"
              />
              <svg
                className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          {/* General Education Checkbox */}
          <div className="sm:col-span-4 flex items-center gap-2">
            <input
              type="checkbox"
              id="includeGeneral"
              checked={includeGeneral}
              onChange={(e) => setIncludeGeneral(e.target.checked)}
              className="w-4 h-4 text-brand-blue border-slate-300 rounded focus:ring-brand-blue cursor-pointer"
            />
            <label htmlFor="includeGeneral" className="text-xs font-semibold text-slate-600 cursor-pointer select-none">
              기초교육원 개설 및 교양 과목 포함하기 (기본 선택)
            </label>
          </div>
        </div>

        {/* Course List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {filteredCourses.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-400 text-xs">
              <span className="font-semibold text-slate-500 mb-1">조회된 강좌가 없습니다.</span>
              <span>필터를 변경하거나 검색어를 다르게 입력해보세요.</span>
            </div>
          ) : (
            filteredCourses.map((c) => {
              const isFull = c.enrolled >= c.capacity && c.capacity > 0
              return (
                <div
                  key={c.id}
                  onClick={() => onCourseSelect(c)}
                  className="p-4 border border-slate-100 hover:border-brand-blue/30 rounded-xl bg-white hover:bg-slate-50/30 hover:shadow-sm transition-all duration-150 cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                        {c.course_code}
                      </span>
                      <span className="text-[10px] font-bold text-brand-blue bg-blue-50 px-2 py-0.5 rounded">
                        {c.course_type}
                      </span>
                      <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
                        {c.year ? `${c.year}학년` : '학년미지정'}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-50 px-2 py-0.5 rounded">
                        {c.credit}학점
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-800 group-hover:text-brand-blue transition-colors duration-150">

                      {c.course_name}
                    </h4>
                    <p className="text-xs text-slate-400 font-medium">
                      {c.professor} 교수님 | {c.college} - {c.department}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center gap-1 shrink-0">
                    <span className="text-[10px] sm:text-xs text-slate-400 font-semibold bg-slate-100/50 px-2 py-1 sm:p-0 sm:bg-transparent rounded-lg">
                      강의실: <span className="text-slate-700 font-bold">{c.classroom || '미지정'}</span>
                    </span>
                    <span
                      className={`text-[10px] sm:text-xs font-bold px-2 py-1 rounded-lg ${
                        isFull 
                          ? 'bg-rose-50 border border-rose-100 text-rose-600' 
                          : 'bg-emerald-50 border border-emerald-100 text-emerald-600'
                      }`}
                    >
                      정원: {c.enrolled}/{c.capacity}명 {isFull && '(정원 초과)'}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50/50 border-t border-slate-100 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  )
}

