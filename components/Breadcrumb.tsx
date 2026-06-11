'use client'

import React from 'react'

interface BreadcrumbProps {
  college?: string
  department?: string
  onBreadcrumbClick: (level: 'home' | 'college', value?: string) => void
}

function Breadcrumb({
  college,
  department,
  onBreadcrumbClick,
}: BreadcrumbProps) {
  return (
    <nav className="w-full py-3 px-4 rounded-xl border border-slate-200/40 glass-panel flex items-center gap-2 text-xs md:text-sm text-slate-500 font-medium select-none overflow-x-auto whitespace-nowrap scrollbar-none">
      {/* Home Link */}
      <button
        onClick={() => onBreadcrumbClick('home')}
        className="hover:text-brand-blue cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30 rounded px-1"
      >
        홈
      </button>

      {/* College Link */}
      {college && (
        <>
          <span className="text-slate-300">/</span>
          <button
            onClick={() => onBreadcrumbClick('college', college)}
            className={`transition-colors duration-150 max-w-[120px] md:max-w-none truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30 rounded px-1 ${
              !department
                ? 'text-brand-blue font-bold cursor-default pointer-events-none'
                : 'hover:text-brand-blue cursor-pointer'
            }`}
          >
            <span className={department ? 'hidden sm:inline' : 'inline'}>{college}</span>
            {department && <span className="sm:hidden inline font-normal text-slate-400">...</span>}
          </button>
        </>
      )}

      {/* Department Link */}
      {college && department && (
        <>
          <span className="text-slate-300">/</span>
          <span className="text-brand-blue font-bold max-w-[150px] md:max-w-none truncate">
            {department}
          </span>
        </>
      )}
    </nav>
  )
}

export default React.memo(Breadcrumb)
