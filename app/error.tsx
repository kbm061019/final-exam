'use client'

import React, { useEffect } from 'react'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Next.js Root Error Boundary caught:', error)
  }, [error])

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-slate-50/50">
      <div className="max-w-md w-full p-8 rounded-3xl border border-rose-200/50 glass-card bg-white/70 shadow-xl shadow-rose-500/5 text-center space-y-6">
        
        {/* Warning Icon with pulse effect */}
        <div className="mx-auto w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 shadow-inner">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-8 h-8 animate-bounce"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.3c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
            />
          </svg>
        </div>

        {/* Message */}
        <div className="space-y-2">
          <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">
            데이터를 불러오는 중 오류가 발생했습니다
          </h2>
          <p className="text-sm text-slate-500 font-medium leading-relaxed">
            서버와의 통신이 원활하지 않거나 일시적인 네트워크 지연이 발생했을 수 있습니다. 다시 시도해 주세요.
          </p>
        </div>

        {/* Error Detail Display */}
        <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl text-left max-h-32 overflow-y-auto">
          <p className="text-xs font-mono text-slate-400 break-all select-all">
            {error.message || '알 수 없는 서버 오류가 발생했습니다.'}
            {error.digest && <span className="block mt-1 font-sans text-[10px] text-slate-400">Digest: {error.digest}</span>}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="flex-1 py-3 px-4 bg-rose-600 text-white rounded-xl text-sm font-semibold hover:bg-rose-700 transition-all duration-200 cursor-pointer shadow-md shadow-rose-500/10 active:scale-95"
          >
            다시 시도
          </button>
          <button
            onClick={() => window.location.reload()}
            className="flex-1 py-3 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer active:scale-95"
          >
            새로고침
          </button>
        </div>
      </div>
    </div>
  )
}
