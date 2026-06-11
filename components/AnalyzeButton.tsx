'use client'

import React from 'react'

interface AnalyzeButtonProps {
  isLoading: boolean
  onClick: (e: React.MouseEvent) => void
  label?: string
}

export default function AnalyzeButton({
  isLoading,
  onClick,
  label = 'AI 강의 분석',
}: AnalyzeButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      aria-label="AI 강의 데이터 심층 분석 시작"
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-600 text-white shadow-sm hover:bg-violet-700 disabled:opacity-50 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
    >
      {isLoading ? (
        <>
          <svg
            className="animate-spin h-3 w-3 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          분석 중...
        </>
      ) : (
        <>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-3.5 h-3.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.813 15.904L9 21l8.982-11.795M18 14.007c0-2.93-2.38-5.307-5.308-5.307-2.93 0-5.308 2.378-5.308 5.307v1.895h10.615v-1.895z"
            />
          </svg>
          {label}
        </>
      )}
    </button>
  )
}
