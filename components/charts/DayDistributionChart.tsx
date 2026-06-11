'use client'

import React from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface DayData {
  day: string
  count: number
}

interface DayDistributionChartProps {
  data: DayData[]
}

export default function DayDistributionChart({ data }: DayDistributionChartProps) {
  const [isMounted, setIsMounted] = React.useState(false)

  React.useEffect(() => {
    setIsMounted(true)
  }, [])

  // Sort data: Monday to Sunday order
  const dayOrder = ['월', '화', '수', '목', '금', '토', '일', '기타/미지정']
  
  const sortedData = [...data].sort((a, b) => {
    let idxA = dayOrder.indexOf(a.day)
    let idxB = dayOrder.indexOf(b.day)
    if (idxA === -1) idxA = 999
    if (idxB === -1) idxB = 999
    return idxA - idxB
  })

  return (
    <div className="p-6 rounded-2xl glass-card w-full">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-slate-800 tracking-tight">
          요일별 개설 강좌 수
        </h3>
        <p className="text-xs text-slate-400 font-medium">
          요일별 강의 분포 (월요일 ~ 일요일)
        </p>
      </div>

      <div className="h-64 w-full">
        {!isMounted || sortedData.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-400 text-sm">
            {!isMounted ? '차트를 불러오는 중입니다...' : '조회된 데이터가 없습니다.'}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={sortedData}
              margin={{ top: 10, right: 10, bottom: 5, left: -20 }}
            >
              <defs>
                <linearGradient id="dayColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.6} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="day"
                tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid rgba(226, 232, 240, 0.8)',
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                  fontFamily: 'Pretendard, sans-serif',
                  fontSize: '12px',
                }}
                labelStyle={{ fontWeight: 600, color: '#1e293b' }}
              />
              <Bar
                dataKey="count"
                name="강좌 수"
                fill="url(#dayColor)"
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
