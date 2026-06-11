'use client'

import React from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface TimeSlotData {
  slot: string
  count: number
}

interface TimeSlotChartProps {
  data: TimeSlotData[]
}

export default function TimeSlotChart({ data }: TimeSlotChartProps) {
  const [isMounted, setIsMounted] = React.useState(false)

  React.useEffect(() => {
    setIsMounted(true)
  }, [])

  // Sorting helper for slots (e.g. 1교시, 2교시, ... 9교시 or 야간교시)
  const sortedData = [...data].sort((a, b) => {
    const getNum = (str: string) => {
      const match = str.match(/\d+/)
      return match ? parseInt(match[0], 10) : 999
    }
    return getNum(a.slot) - getNum(b.slot)
  })

  return (
    <div className="p-6 rounded-2xl glass-card w-full">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-slate-800 tracking-tight">
          교시별 개설 강좌 수
        </h3>
        <p className="text-xs text-slate-400 font-medium">
          교시 시간대별 수업 집중 현황 (Area Chart)
        </p>
      </div>

      <div className="h-64 w-full">
        {!isMounted || sortedData.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-400 text-sm">
            {!isMounted ? '차트를 불러오는 중입니다...' : '조회된 데이터가 없습니다.'}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart
              data={sortedData}
              margin={{ top: 10, right: 10, bottom: 5, left: -20 }}
            >
              <defs>
                <linearGradient id="timeColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="slot"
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
              <Area
                type="monotone"
                dataKey="count"
                name="강좌 수"
                stroke="#10b981"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#timeColor)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
