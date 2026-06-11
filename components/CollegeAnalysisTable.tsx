'use client'

import React, { useState, useMemo } from 'react'
import { CollegeAnalysis } from '../types'

interface CollegeAnalysisTableProps {
  data: CollegeAnalysis[]
  onCollegeClick: (college: string) => void
}

type SortKey = 'college' | 'courseCount' | 'totalEnrolled' | 'avgEnrollmentRate' | 'foreignLanguageRate'
type SortOrder = 'asc' | 'desc'

function CollegeAnalysisTable({
  data,
  onCollegeClick,
}: CollegeAnalysisTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('courseCount')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')

  // Handle header click to toggle sorting
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortOrder('desc') // default to desc on new key
    }
  }

  // Memoized sorted data
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      let valA = a[sortKey]
      let valB = b[sortKey]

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
  }, [data, sortKey, sortOrder])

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

  try {
    return (
      <div className="w-full p-6 rounded-2xl glass-card overflow-hidden">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-800 tracking-tight">
            대학(원)별 강좌 통계 요약
          </h3>
          <p className="text-xs text-slate-400 font-medium">
            각 단과대학별 개설 및 수강 효율성 비교 (정렬 및 클릭 필터링 가능)
          </p>
        </div>

        {/* Responsive horizontal scroll wrapper */}
        <div className="w-full overflow-x-auto rounded-xl border border-slate-100 shadow-sm bg-white/40">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200/60 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                {/* College Name Header */}
                <th
                  onClick={() => handleSort('college')}
                  className="py-3.5 px-4 cursor-pointer hover:bg-slate-100/50 transition-colors duration-150 select-none"
                >
                  대학명 <SortIndicator k="college" />
                </th>
                
                {/* Course Count Header */}
                <th
                  onClick={() => handleSort('courseCount')}
                  className="py-3.5 px-4 text-right cursor-pointer hover:bg-slate-100/50 transition-colors duration-150 select-none"
                >
                  강좌 수 <SortIndicator k="courseCount" />
                </th>
                
                {/* Total Enrolled Header */}
                <th
                  onClick={() => handleSort('totalEnrolled')}
                  className="py-3.5 px-4 text-right cursor-pointer hover:bg-slate-100/50 transition-colors duration-150 select-none"
                >
                  총 수강인원 <SortIndicator k="totalEnrolled" />
                </th>
                
                {/* Avg Enrollment Rate Header */}
                <th
                  onClick={() => handleSort('avgEnrollmentRate')}
                  className="py-3.5 px-4 text-right cursor-pointer hover:bg-slate-100/50 transition-colors duration-150 select-none"
                >
                  평균 수강률 <SortIndicator k="avgEnrollmentRate" />
                </th>
                
                {/* Foreign Language Rate Header */}
                <th
                  onClick={() => handleSort('foreignLanguageRate')}
                  className="py-3.5 px-4 text-right cursor-pointer hover:bg-slate-100/50 transition-colors duration-150 select-none"
                >
                  원어 강의 비율 <SortIndicator k="foreignLanguageRate" />
                </th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {sortedData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    표시할 데이터가 없습니다.
                  </td>
                </tr>
              ) : (
                sortedData.map((row) => (
                  <tr
                    key={row.college}
                    onClick={() => onCollegeClick(row.college)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors duration-150 border-b border-slate-100/50"
                  >
                    {/* College Name */}
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {row.college}
                    </td>
                    
                    {/* Course Count */}
                    <td className="py-3.5 px-4 text-right tabular-nums">
                      {row.courseCount.toLocaleString()}개
                    </td>
                    
                    {/* Total Enrolled */}
                    <td className="py-3.5 px-4 text-right tabular-nums">
                      {row.totalEnrolled.toLocaleString()}명
                    </td>
                    
                    {/* Avg Enrollment Rate */}
                    <td className="py-3.5 px-4 text-right tabular-nums font-medium text-emerald-600">
                      {row.avgEnrollmentRate.toFixed(1)}%
                    </td>
                    
                    {/* Foreign Language Rate */}
                    <td className="py-3.5 px-4 text-right tabular-nums text-violet-600">
                      {row.foreignLanguageRate.toFixed(1)}%
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    )
  } catch (error) {
    console.error('CollegeAnalysisTable Render Error:', error)
    return (
      <div className="w-full p-6 rounded-2xl glass-card text-center py-12 text-slate-500 border border-rose-100 bg-rose-50/10">
        <p className="text-rose-500 font-bold mb-1">테이블 렌더링 오류</p>
        <p className="text-xs text-slate-400">대학 통계 요약 데이터를 표시할 수 없습니다.</p>
      </div>
    )
  }
}

export default React.memo(CollegeAnalysisTable)
