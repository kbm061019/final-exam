'use client'

import React from 'react'
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { CourseTypeData } from '../../types'

interface CourseTypeChartProps {
  data: CourseTypeData[]
}

export default function CourseTypeChart({ data }: CourseTypeChartProps) {
  const [isMounted, setIsMounted] = React.useState(false)

  React.useEffect(() => {
    setIsMounted(true)
  }, [])

  try {
    return (
      <div className="w-full p-6 rounded-2xl glass-card">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-800 tracking-tight">
            이수구분별 강좌 및 수강 정보
          </h3>
          <p className="text-xs text-slate-400 font-medium">
            이수구분별 강좌 수와 평균 수강인원 분포
          </p>
        </div>

        <div className="h-80 w-full">
          {!isMounted || data.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-400 text-sm">
              {!isMounted ? '차트를 불러오는 중입니다...' : '조회된 데이터가 없습니다.'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <ComposedChart
                data={data}
                margin={{ top: 20, right: 20, bottom: 20, left: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="courseType"
                  tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
                  axisLine={{ stroke: '#cbd5e1' }}
                />
                {/* Left Y Axis for Bar Chart (Course count) */}
                <YAxis
                  yAxisId="left"
                  label={{
                    value: '강좌 수 (개)',
                    angle: -90,
                    position: 'insideLeft',
                    offset: 10,
                    fill: '#64748b',
                    fontSize: 10,
                    fontWeight: 500,
                  }}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={{ stroke: '#cbd5e1' }}
                />
                {/* Right Y Axis for Line Chart (Avg enrolled) */}
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  label={{
                    value: '평균 수강인원 (명)',
                    angle: 90,
                    position: 'insideRight',
                    offset: 10,
                    fill: '#64748b',
                    fontSize: 10,
                    fontWeight: 500,
                  }}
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
                  }}
                  labelStyle={{ fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}
                />
                <Legend
                  verticalAlign="top"
                  height={36}
                  wrapperStyle={{
                    fontSize: 12,
                    fontFamily: 'Pretendard, sans-serif',
                    fontWeight: 500,
                  }}
                />
                
                {/* Bar representing Course Count */}
                <Bar
                  yAxisId="left"
                  dataKey="count"
                  name="강좌 수"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={45}
                />
                
                {/* Line representing Average Enrolled students */}
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="avgEnrolled"
                  name="평균 수강인원"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                  activeDot={{ r: 6 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    )
  } catch (error) {
    console.error('CourseTypeChart Render Error:', error)
    return (
      <div className="w-full p-6 rounded-2xl glass-card flex flex-col items-center justify-center h-80 text-slate-500 border border-rose-100 bg-rose-50/10">
        <span className="text-rose-500 font-bold mb-1">차트 오류</span>
        <span className="text-xs text-slate-400">데이터를 표시할 수 없습니다.</span>
      </div>
    )
  }
}
