'use client'

import React, { useState, useMemo } from 'react'
import { Course } from '../types'

interface CourseDetailTableProps {
  courses: Course[]
  pageSize?: number
}

type SortKey = 'course_code' | 'course_name' | 'professor' | 'credit' | 'course_type' | 'teaching_method' | 'time' | 'enrolled_ratio'
type SortOrder = 'asc' | 'desc'

function CourseDetailTable({
  courses,
  pageSize = 20,
}: CourseDetailTableProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [sortKey, setSortKey] = useState<SortKey>('course_code')
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')
  const [showOnlyImportant, setShowOnlyImportant] = useState(false)

  // Handle header click to toggle sorting
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortOrder('asc')
    }
    setCurrentPage(1) // Reset to page 1 on sort change
  }

  // 1. Filter courses by search term
  const filteredCourses = useMemo(() => {
    if (!searchTerm.trim()) return courses

    const term = searchTerm.toLowerCase()
    return courses.filter((course) => {
      const code = (course.course_code || '').toLowerCase()
      const name = (course.course_name || '').toLowerCase()
      const prof = (course.professor || '').toLowerCase()
      return code.includes(term) || name.includes(term) || prof.includes(term)
    })
  }, [courses, searchTerm])

  // 2. Sort filtered courses
  const sortedCourses = useMemo(() => {
    return [...filteredCourses].sort((a, b) => {
      let valA: any = ''
      let valB: any = ''

      if (sortKey === 'enrolled_ratio') {
        const ratioA = a.capacity > 0 ? a.enrolled / a.capacity : 0
        const ratioB = b.capacity > 0 ? b.enrolled / b.capacity : 0
        return sortOrder === 'asc' ? ratioA - ratioB : ratioB - ratioA
      }

      if (sortKey === 'time') {
        valA = `${a.day_of_week || ''} ${a.time_slot || ''}`
        valB = `${b.day_of_week || ''} ${b.time_slot || ''}`
      } else {
        valA = a[sortKey] ?? ''
        valB = b[sortKey] ?? ''
      }

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortOrder === 'asc'
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA)
      }

      // Numeric comparison
      const numA = Number(valA) || 0
      const numB = Number(valB) || 0
      return sortOrder === 'asc' ? numA - numB : numB - numA
    })
  }, [filteredCourses, sortKey, sortOrder])

  // 3. Paginate sorted courses
  const totalPages = Math.max(1, Math.ceil(sortedCourses.length / pageSize))
  const paginatedCourses = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    return sortedCourses.slice(startIndex, startIndex + pageSize)
  }, [sortedCourses, currentPage, pageSize])

  // Helper component for sorting direction indicator
  const SortIndicator = ({ k }: { k: SortKey }) => {
    if (sortKey !== k) {
      return <span className="ml-1 text-slate-300">↕</span>
    }
    return sortOrder === 'asc' ? (
      <span className="ml-1 text-brand-blue font-bold">↑</span>
    ) : (
      <span className="ml-1 text-brand-blue font-bold">↓</span>
    )
  }

  // Get enrollment rate style
  const getEnrollmentRateStyle = (enrolled: number, capacity: number) => {
    if (capacity <= 0) return 'text-green-500 font-semibold'
    const rate = (enrolled / capacity) * 100
    if (rate >= 100) return 'text-red-500 font-bold'
    if (rate >= 80) return 'text-yellow-600 font-semibold'
    return 'text-green-600 font-medium'
  }

  try {
    return (
      <div className="w-full p-4 md:p-6 rounded-2xl glass-card space-y-4">
        {/* Table Header and Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800 tracking-tight">
              개설 강좌 상세 목록
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              전체 검색 결과: {filteredCourses.length.toLocaleString()}개 강좌
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            {/* Option to show only important columns */}
            <label className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer bg-white/60 hover:bg-slate-100/70 transition-colors py-2.5 px-3.5 rounded-xl border border-slate-200/50 select-none glass-card shrink-0 focus-within:ring-2 focus-within:ring-brand-blue/30">
              <input
                type="checkbox"
                checked={showOnlyImportant}
                onChange={(e) => setShowOnlyImportant(e.target.checked)}
                className="rounded text-brand-blue focus:ring-brand-blue/20 w-4 h-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
              />
              <span>중요 열만 보기</span>
            </label>

            {/* Search Input */}
            <div className="relative w-full sm:w-72 md:w-80">
              <input
                type="text"
                placeholder="강좌명, 교수명, 강좌번호 검색..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1) // Reset to page 1 on search
                }}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border border-slate-200/80 bg-white/70 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all focus-visible:ring-brand-blue/30"
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="absolute left-3.5 top-3 w-4 h-4 text-slate-400"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Table Grid Wrapper (Responsive) */}
        <div className="w-full overflow-x-auto rounded-xl border border-slate-100 shadow-sm bg-white/40">
          <table className="w-full text-left border-collapse min-w-[640px] md:min-w-[960px]">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200/60 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                {/* Hide course_code on small mobile devices or if showOnlyImportant is true */}
                <th
                  onClick={() => handleSort('course_code')}
                  className={`py-3 px-3 md:px-4 cursor-pointer hover:bg-slate-100/50 transition-colors select-none ${
                    showOnlyImportant ? 'hidden' : 'hidden sm:table-cell'
                  }`}
                >
                  강좌번호 <SortIndicator k="course_code" />
                </th>
                <th
                  onClick={() => handleSort('course_name')}
                  className="py-3 px-3 md:px-4 cursor-pointer hover:bg-slate-100/50 transition-colors select-none"
                >
                  강좌명 <SortIndicator k="course_name" />
                </th>
                <th
                  onClick={() => handleSort('professor')}
                  className="py-3 px-3 md:px-4 cursor-pointer hover:bg-slate-100/50 transition-colors select-none"
                >
                  담당교수 <SortIndicator k="professor" />
                </th>
                <th
                  onClick={() => handleSort('credit')}
                  className={`py-3 px-3 md:px-4 text-center cursor-pointer hover:bg-slate-100/50 transition-colors select-none ${
                    showOnlyImportant ? 'hidden' : 'hidden md:table-cell'
                  }`}
                >
                  학점 <SortIndicator k="credit" />
                </th>
                <th
                  onClick={() => handleSort('course_type')}
                  className={`py-3 px-3 md:px-4 cursor-pointer hover:bg-slate-100/50 transition-colors select-none ${
                    showOnlyImportant ? 'hidden' : 'hidden sm:table-cell'
                  }`}
                >
                  이수구분 <SortIndicator k="course_type" />
                </th>
                <th
                  onClick={() => handleSort('teaching_method')}
                  className={`py-3 px-3 md:px-4 cursor-pointer hover:bg-slate-100/50 transition-colors select-none ${
                    showOnlyImportant ? 'hidden' : 'hidden lg:table-cell'
                  }`}
                >
                  수업방법 <SortIndicator k="teaching_method" />
                </th>
                <th
                  onClick={() => handleSort('time')}
                  className={`py-3 px-3 md:px-4 cursor-pointer hover:bg-slate-100/50 transition-colors select-none ${
                    showOnlyImportant ? 'hidden' : 'hidden md:table-cell'
                  }`}
                >
                  요일/교시 <SortIndicator k="time" />
                </th>
                <th className="py-3 px-3 md:px-4 text-right">수강인원/정원</th>
                <th
                  onClick={() => handleSort('enrolled_ratio')}
                  className="py-3 px-3 md:px-4 text-right cursor-pointer hover:bg-slate-100/50 transition-colors select-none"
                >
                  수강률 <SortIndicator k="enrolled_ratio" />
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {paginatedCourses.length === 0 ? (
                <tr>
                  <td colSpan={showOnlyImportant ? 4 : 9} className="py-8 text-center text-slate-400">
                    검색 조건과 일치하는 강좌가 없습니다.
                  </td>
                </tr>
              ) : (
                paginatedCourses.map((course) => {
                  const enrollmentRate =
                    course.capacity > 0 ? (course.enrolled / course.capacity) * 100 : 0
                  return (
                    <tr
                      key={course.id}
                      className="hover:bg-slate-50/50 transition-colors duration-150"
                    >
                      <td className={`py-3.5 px-3 md:px-4 font-mono text-xs text-slate-600 ${
                        showOnlyImportant ? 'hidden' : 'hidden sm:table-cell'
                      }`}>
                        {course.course_code}
                      </td>
                      <td className="py-3.5 px-3 md:px-4 font-semibold text-slate-800">
                        {course.course_name}
                      </td>
                      <td className="py-3.5 px-3 md:px-4 text-slate-700">{course.professor || '-'}</td>
                      <td className={`py-3.5 px-3 md:px-4 text-center font-semibold text-slate-600 ${
                        showOnlyImportant ? 'hidden' : 'hidden md:table-cell'
                      }`}>
                        {course.credit}학점
                      </td>
                      <td className={`py-3.5 px-3 md:px-4 ${
                        showOnlyImportant ? 'hidden' : 'hidden sm:table-cell'
                      }`}>
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                          {course.course_type}
                        </span>
                      </td>
                      <td className={`py-3.5 px-3 md:px-4 text-slate-600 text-xs ${
                        showOnlyImportant ? 'hidden' : 'hidden lg:table-cell'
                      }`}>
                        {course.teaching_method}
                      </td>
                      <td className={`py-3.5 px-3 md:px-4 text-slate-600 text-xs font-medium ${
                        showOnlyImportant ? 'hidden' : 'hidden md:table-cell'
                      }`}>
                        {course.day_of_week || '-'} / {course.time_slot || '-'}
                      </td>
                      <td className="py-3.5 px-3 md:px-4 text-right tabular-nums">
                        <span className="font-semibold text-slate-800">{course.enrolled}</span>
                        <span className="text-slate-400"> / {course.capacity}</span>
                      </td>
                      <td
                        className={`py-3.5 px-3 md:px-4 text-right tabular-nums ${getEnrollmentRateStyle(
                          course.enrolled,
                          course.capacity
                        )}`}
                      >
                        {enrollmentRate.toFixed(0)}%
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 bg-white/70 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white/70 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              이전
            </button>
            
            <span className="text-xs font-semibold text-slate-500">
              {currentPage} / {totalPages} 페이지
            </span>
            
            <button
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 bg-white/70 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white/70 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              다음
            </button>
          </div>
        )}
      </div>
    )
  } catch (error) {
    console.error('CourseDetailTable Render Error:', error)
    return (
      <div className="w-full p-6 rounded-2xl glass-card text-center py-12 text-slate-500 border border-rose-100 bg-rose-50/10">
        <p className="text-rose-500 font-bold mb-1">테이블 렌더링 오류</p>
        <p className="text-xs text-slate-400">강좌 상세 목록 데이터를 표시할 수 없습니다.</p>
      </div>
    )
  }
}

export default React.memo(CourseDetailTable)
