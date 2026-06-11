'use client'

import React from 'react'
import { collegeStructure } from '../lib/data/collegeStructure'

interface SidebarProps {
  selectedCollege?: string
  selectedDepartment?: string
  onCollegeClick: (college: string) => void
  onDepartmentClick: (college: string, department: string) => void
  onResetFilter: () => void
}

function Sidebar({
  selectedCollege,
  selectedDepartment,
  onCollegeClick,
  onDepartmentClick,
  onResetFilter,
}: SidebarProps) {
  const isAllSelected = !selectedCollege && !selectedDepartment

  const [expandedColleges, setExpandedColleges] = React.useState<Record<string, boolean>>(() => {
    if (selectedCollege) {
      return { [selectedCollege]: true }
    }
    return {}
  })

  // Toggle college expansion
  const toggleExpand = React.useCallback((collegeName: string) => {
    setExpandedColleges((prev) => ({
      ...prev,
      [collegeName]: !prev[collegeName],
    }))
  }, [])

  // Automatically expand the selected college if it changes
  React.useEffect(() => {
    if (selectedCollege) {
      setExpandedColleges((prev) => ({
        ...prev,
        [selectedCollege]: true,
      }))
    }
  }, [selectedCollege])

  return (
    <aside className="w-full md:w-64 h-full flex flex-col rounded-2xl border border-slate-200/50 glass-panel overflow-hidden">
      {/* Header / Reset button */}
      <div className="p-4 border-b border-slate-200/50">
        <button
          onClick={onResetFilter}
          aria-label="필터 전체 초기화 및 전체 강좌 보기"
          className={`w-full py-2.5 px-4 rounded-xl text-left text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30 ${
            isAllSelected
              ? 'bg-brand-blue text-white shadow-md shadow-blue-500/10'
              : 'text-slate-700 hover:bg-slate-100/80 hover:text-brand-blue'
          }`}
        >
          전체 보기
        </button>
      </div>

      {/* College List with Departments (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {collegeStructure.map((college) => {
          const isCollegeActive = selectedCollege === college.name && !selectedDepartment
          const isExpanded = !!expandedColleges[college.name]

          return (
            <div key={college.id} className="space-y-1.5">
              {/* College Title Row */}
              <div className="flex items-center justify-between w-full rounded-lg transition-all duration-150 hover:bg-slate-100/50">
                <button
                  onClick={() => {
                    onCollegeClick(college.name)
                    if (!isExpanded) {
                      toggleExpand(college.name)
                    }
                  }}
                  aria-current={isCollegeActive ? 'true' : undefined}
                  className={`flex-1 text-left py-1.5 px-2.5 rounded-lg text-sm font-semibold transition-all duration-150 truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30 ${
                    isCollegeActive
                      ? 'text-brand-blue bg-blue-50/70 border-l-2 border-brand-blue font-bold'
                      : 'text-slate-800 hover:text-brand-blue'
                  }`}
                >
                  {college.name}
                </button>
                {college.departments.length > 0 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleExpand(college.name)
                    }}
                    aria-label={`${college.name} 학과 목록 토글`}
                    className="p-1.5 mr-1 text-slate-400 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30 rounded"
                  >
                    <svg
                      className={`w-3.5 h-3.5 transform transition-transform duration-200 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Departments */}
              {college.departments.length > 0 && isExpanded && (
                <div className="pl-4 space-y-1">
                  {college.departments.map((dept) => {
                    const isDeptActive =
                      selectedCollege === college.name && selectedDepartment === dept.name

                    return (
                      <button
                        key={dept.id}
                        onClick={() => onDepartmentClick(college.name, dept.name)}
                        aria-current={isDeptActive ? 'true' : undefined}
                        className={`w-full text-left py-1 px-2.5 rounded-md text-xs font-normal transition-all duration-150 truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30 ${
                          isDeptActive
                            ? 'text-brand-blue bg-blue-50/50 font-medium'
                            : 'text-slate-500 hover:text-brand-blue hover:bg-slate-50/30'
                        }`}
                      >
                        {dept.name}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Sidebar Footer Section */}
      <div className="p-4 border-t border-slate-200/50 bg-slate-50/30 text-[10px] sm:text-xs text-slate-400 space-y-2 font-sans shrink-0">
        <p className="font-semibold text-slate-500">
          Copyright &copy; 202500272 <span className="text-slate-700 font-bold">김병민</span>
        </p>
        <div className="flex flex-col gap-1.5">
          <a
            href="https://www.inu.ac.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-blue transition-colors duration-150 flex items-center gap-1"
          >
            <span className="text-slate-300">▪</span> 인천대학교 홈페이지
          </a>
          <a
            href="https://portal.inu.ac.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-blue transition-colors duration-150 flex items-center gap-1"
          >
            <span className="text-slate-300">▪</span> INU 포털
          </a>
          <a
            href="https://cyber.inu.ac.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-blue transition-colors duration-150 flex items-center gap-1"
          >
            <span className="text-slate-300">▪</span> 이러닝
          </a>
        </div>
      </div>
    </aside>
  )
}

export default React.memo(Sidebar)
