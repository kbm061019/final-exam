'use client'

import React from 'react'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface TeachingMethodData {
  method: string
  count: number
}

interface TeachingMethodChartProps {
  data: TeachingMethodData[]
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b']

export default function TeachingMethodChart({ data }: TeachingMethodChartProps) {
  const [isMounted, setIsMounted] = React.useState(false)

  React.useEffect(() => {
    setIsMounted(true)
  }, [])

  // Map internal property keys to match Recharts expected name-value structure
  const chartData = data.map((item) => ({
    name: item.method,
    value: item.count,
  }))

  const total = chartData.reduce((acc, curr) => acc + curr.value, 0)

  // Custom Tooltip Formatter
  const renderTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const { name, value } = payload[0]
      const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0'
      return (
        <div className="bg-white/95 p-3 border border-slate-200/80 rounded-xl shadow-lg font-sans text-xs">
          <p className="font-semibold text-slate-800 mb-1">{name}</p>
          <p className="text-slate-600">
            강좌 수: <span className="font-bold text-slate-900">{value}개</span> ({percentage}%)
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="p-6 rounded-2xl glass-card w-full">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-slate-800 tracking-tight">
          수업방법 분포
        </h3>
        <p className="text-xs text-slate-400 font-medium">
          대면, 비대면, 혼합 등 강의 방식 비중
        </p>
      </div>

      <div className="h-64 w-full">
        {!isMounted || chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-400 text-sm">
            {!isMounted ? '차트를 불러오는 중입니다...' : '조회된 데이터가 없습니다.'}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => {
                  if (typeof percent !== 'number' || percent < 0.03) return null
                  const pct = (percent * 100).toFixed(0)
                  return `${name} (${pct}%)`
                }}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={renderTooltip} />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{
                  fontSize: 11,
                  fontFamily: 'Pretendard, sans-serif',
                  paddingTop: 10,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
