'use client'

import React, { useEffect, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import ReactMarkdown from 'react-markdown'
import { Course } from '../types'

interface AnalysisModalProps {
  isOpen: boolean
  onClose: () => void
  college?: string
  department?: string
  courses: Course[]
}

export default function AnalysisModal({
  isOpen,
  onClose,
  college,
  department,
  courses,
}: AnalysisModalProps) {
  const [resultText, setResultText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const contentEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  // Trigger AI analysis when modal opens
  useEffect(() => {
    if (!isOpen) {
      setResultText('')
      setError(null)
      return
    }

    const startAnalysis = async () => {
      setIsLoading(true)
      setError(null)
      setResultText('')

      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            courses,
            college,
            department,
          }),
        })

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}))
          throw new Error(errData.error || `에러 발생: status ${response.status}`)
        }

        const reader = response.body?.getReader()
        const decoder = new TextDecoder()

        if (!reader) {
          throw new Error('응답 스트림을 읽을 수 없습니다.')
        }

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          setResultText((prev) => prev + chunk)
        }
      } catch (err: any) {
        console.error(err)
        setError(err.message || 'AI 분석 도중 예기치 못한 에러가 발생했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    startAnalysis()
  }, [isOpen, courses, college, department])

  // Scroll to bottom as streaming content comes in
  useEffect(() => {
    contentEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [resultText])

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

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Download analyzed report as .md file
  const handleDownload = () => {
    if (!resultText) return

    const targetName = department
      ? `${college}_${department}`
      : college
      ? college
      : '전체강좌'

    const blob = new Blob([resultText], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `인천대_2026-1학기_AI강의분석_${targetName}.md`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  if (!isOpen || !mounted) return null

  const targetDisplayName = department
    ? `${college} > ${department}`
    : college
    ? college
    : '전체 대학/학과'

  return createPortal(
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      {/* Modal Container */}
      <div 
        role="dialog" 
        aria-modal="true" 
        aria-labelledby="modal-title" 
        aria-describedby="modal-desc"
        className="w-full max-w-4xl max-h-[80vh] bg-white/95 rounded-2xl border border-slate-200/50 shadow-2xl flex flex-col overflow-hidden glass-panel"
        onClick={(e) => e.stopPropagation()} // Prevent modal from closing when clicking inside
      >

        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 id="modal-title" className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-violet-100 text-violet-700">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.813 15.904L9 21l8.982-11.795M18 14.007c0-2.93-2.38-5.307-5.308-5.307-2.93 0-5.308 2.378-5.308 5.307v1.895h10.615v-1.895z"
                  />
                </svg>
              </span>
              AI 강의 데이터 심층 분석
            </h2>
            <p id="modal-desc" className="text-xs text-slate-400 font-semibold mt-1">
              대상 범위: {targetDisplayName} ({courses.length}개 강좌 분석)
            </p>
          </div>
          
          <button
            onClick={onClose}
            aria-label="닫기"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-50/30">
          {error ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
              <div className="p-4 rounded-full bg-red-50 text-red-500">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-10 h-10"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                  />
                </svg>
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-800">분석을 진행할 수 없습니다</h4>
                <p className="text-sm text-slate-500 mt-1 max-w-md">{error}</p>
              </div>
            </div>
          ) : !resultText && isLoading ? (
            /* Loading State */
            <div className="h-full flex flex-col items-center justify-center space-y-4">
              <div className="flex space-x-2">
                <div className="w-3 h-3 bg-violet-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-3 h-3 bg-violet-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-3 h-3 bg-violet-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              <p className="text-sm font-semibold text-slate-500">
                Gemini AI가 교과목 통계 자료를 기획 분석 중입니다...
              </p>
            </div>
          ) : (
            /* Streaming Content */
            <div className="prose prose-slate max-w-none prose-sm md:prose-base font-sans text-slate-800 leading-relaxed">
              <ReactMarkdown>{resultText}</ReactMarkdown>
              
              {isLoading && (
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-violet-600 mt-4 animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-violet-600"></span>
                  AI 답변 생성 중...
                </div>
              )}
              <div ref={contentEndRef} />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            닫기
          </button>
          
          <button
            onClick={handleDownload}
            disabled={!resultText}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-violet-600 text-white shadow-sm hover:bg-violet-700 disabled:opacity-40 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-4 h-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
              />
            </svg>
            마크다운 다운로드 (.md)
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
