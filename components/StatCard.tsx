'use client'

import React, { useEffect, useState } from 'react'

interface StatCardProps {
  title: string
  value: number
  subtitle?: string
  suffix?: string
  icon?: React.ReactNode
  colorClass?: string
}

function StatCard({
  title,
  value,
  subtitle,
  suffix = '',
  icon,
  colorClass = 'text-brand-blue',
}: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    let start = 0
    const end = value
    if (start === end) {
      setDisplayValue(end)
      return
    }

    const duration = 1000 // 1 second animation
    const incrementTime = 20
    const totalSteps = duration / incrementTime
    const increment = (end - start) / totalSteps
    let currentStep = 0

    const timer = setInterval(() => {
      currentStep++
      start += increment
      if (currentStep >= totalSteps) {
        setDisplayValue(end)
        clearInterval(timer)
      } else {
        setDisplayValue(Math.floor(start * 10) / 10) // Keeping 1 decimal place if float
      }
    }, incrementTime)

    return () => clearInterval(timer)
  }, [value])

  // Formatting for number output
  const formattedValue = suffix === '%' 
    ? displayValue.toFixed(1)
    : Math.round(displayValue).toLocaleString()

  return (
    <div className="p-6 rounded-2xl glass-card flex items-center justify-between transition-all duration-300 hover:scale-[1.02] hover:shadow-lg">
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {title}
        </span>
        <h3 className="text-3xl font-bold text-slate-900 tracking-tight">
          {formattedValue}
          <span className="text-lg font-semibold text-slate-600 ml-0.5">{suffix}</span>
        </h3>
        {subtitle && (
          <p className="text-xs text-slate-400 font-medium">{subtitle}</p>
        )}
      </div>
      
      {icon && (
        <div className={`p-4 rounded-2xl bg-white/50 border border-slate-100 shadow-sm ${colorClass}`}>
          {icon}
        </div>
      )}
    </div>
  )
}

export default React.memo(StatCard)
