'use client'

import React, { useEffect } from 'react'
import { ScheduleConflict } from '../../types'

interface ConflictWarningProps {
  isOpen: boolean
  onClose: () => void
  conflict: ScheduleConflict | null
  onReplace: () => void
}

export default function ConflictWarning({
  isOpen,
  onClose,
  conflict,
  onReplace,
}: ConflictWarningProps) {
  // Listen for Escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen || !conflict) return null

  const { course1, course2 } = conflict

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-fade-in">
      {/* Modal Container */}
      <div 
        role="dialog"
        aria-modal="true"
        aria-labelledby="conflict-title"
        className="bg-white/95 border border-red-100 shadow-2xl rounded-2xl w-full max-w-lg flex flex-col overflow-hidden font-sans glass-card animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Red accent top bar */}
        <div className="h-1.5 bg-rose-500 w-full" />

        {/* Content Header */}
        <div className="p-6 flex items-start gap-4">
          <div className="p-3 bg-rose-50 text-rose-500 rounded-2xl shrink-0">
            <svg 
              className="w-6 h-6 animate-pulse" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
              />
            </svg>
          </div>
          <div className="space-y-1">
            <h3 id="conflict-title" className="text-base font-extrabold text-slate-800 tracking-tight">
              시간표 일정이 중복됩니다!
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              선택한 시간대에 이미 등록된 다른 강의가 있습니다.
            </p>
          </div>
        </div>

        {/* Conflict Details Panel */}
        <div className="px-6 pb-6 space-y-4">
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-3">
            {/* Existing Course */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">기존 강좌</span>
              <div className="flex justify-between items-center text-xs">
                <span className="font-extrabold text-slate-700">{course1.course.course_name}</span>
                <span className="text-slate-500 font-medium">{course1.course.professor} 교수</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">
                시간대: {course1.dayOfWeek}요일 {course1.startHour}시 ~ {course1.endHour}시
              </p>
            </div>

            <div className="h-px bg-slate-200/50 w-full" />

            {/* New Course */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-rose-500 uppercase">새로 추가하려는 강좌</span>
              <div className="flex justify-between items-center text-xs">
                <span className="font-extrabold text-rose-600">{course2.course.course_name}</span>
                <span className="text-slate-500 font-medium">{course2.course.professor} 교수</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">
                시간대: {course2.dayOfWeek}요일 {course2.startHour}시 ~ {course2.endHour}시
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            새로운 강의를 추가하기 위해서 기존의 중복되는 강의를 지우고 대체하시겠습니까?
          </p>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
          >
            기존 강좌 유지 (취소)
          </button>
          <button
            onClick={onReplace}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm hover:shadow transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            기존 강좌 삭제하고 추가
          </button>
        </div>
      </div>
    </div>
  )
}
