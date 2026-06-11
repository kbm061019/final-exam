'use client'

import React, { useState, useMemo, useCallback, useEffect } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import Sidebar from '../components/Sidebar'
import Breadcrumb from '../components/Breadcrumb'
import StatsOverview from '../components/StatsOverview'
import CollegeAnalysisTable from '../components/CollegeAnalysisTable'
import CourseDetailTable from '../components/CourseDetailTable'
import AnalyzeButton from '../components/AnalyzeButton'
import MobileMenu from '../components/MobileMenu'
import { Course, Statistics, CourseTypeData, CollegeAnalysis } from '../types'

// Lazy loaded components (for performance optimization)
const CourseTypeChart = dynamic(() => import('../components/charts/CourseTypeChart'), {
  loading: () => <div className="h-80 w-full animate-pulse bg-slate-200/40 rounded-2xl border border-slate-200/20 glass-panel" />,
  ssr: false,
})
const TeachingMethodChart = dynamic(() => import('../components/charts/TeachingMethodChart'), {
  loading: () => <div className="h-64 w-full animate-pulse bg-slate-200/40 rounded-2xl border border-slate-200/20 glass-panel" />,
  ssr: false,
})
const CreditDistributionChart = dynamic(() => import('../components/charts/CreditDistributionChart'), {
  loading: () => <div className="h-64 w-full animate-pulse bg-slate-200/40 rounded-2xl border border-slate-200/20 glass-panel" />,
  ssr: false,
})
const DayDistributionChart = dynamic(() => import('../components/charts/DayDistributionChart'), {
  loading: () => <div className="h-80 w-full animate-pulse bg-slate-200/40 rounded-2xl border border-slate-200/20 glass-panel" />,
  ssr: false,
})
const TimeSlotChart = dynamic(() => import('../components/charts/TimeSlotChart'), {
  loading: () => <div className="h-80 w-full animate-pulse bg-slate-200/40 rounded-2xl border border-slate-200/20 glass-panel" />,
  ssr: false,
})
const AnalysisModal = dynamic(() => import('../components/AnalysisModal'), {
  ssr: false,
})

interface DashboardClientProps {
  initialCourses: Course[]
}

export default function DashboardClient({ initialCourses }: DashboardClientProps) {
  const [selectedCollege, setSelectedCollege] = useState<string | undefined>(undefined)
  const [selectedDepartment, setSelectedDepartment] = useState<string | undefined>(undefined)
  
  // Mobile Sidebar Toggle State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // AI Analysis Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalCollege, setModalCollege] = useState<string | undefined>(undefined)
  const [modalDepartment, setModalDepartment] = useState<string | undefined>(undefined)

  const [timetableCount, setTimetableCount] = useState<number>(0)

  // Load schedule count from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('inu-timetable-schedule')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          // Count unique courses
          const uniqueIds = new Set(parsed.map((sc: any) => sc.course.id))
          setTimetableCount(uniqueIds.size)
        }
      }
    } catch (e) {
      console.error(e)
    }
  }, [])

  // 1. Filter courses locally based on current state
  const filteredCourses = useMemo(() => {
    return initialCourses.filter((course) => {
      if (selectedCollege && course.college !== selectedCollege) {
        return false
      }
      if (selectedDepartment && course.department !== selectedDepartment) {
        return false
      }
      return true
    })
  }, [initialCourses, selectedCollege, selectedDepartment])

  // Get courses specifically selected for the AI modal scope
  const modalCourses = useMemo(() => {
    return initialCourses.filter((course) => {
      if (modalCollege && course.college !== modalCollege) {
        return false
      }
      if (modalDepartment && course.department !== modalDepartment) {
        return false
      }
      return true
    })
  }, [initialCourses, modalCollege, modalDepartment])

  // 2. Calculate statistics for the current selection
  const statistics = useMemo<Statistics>(() => {
    const totalCourses = filteredCourses.length
    if (totalCourses === 0) {
      return {
        totalCourses: 0,
        totalEnrolled: 0,
        avgEnrollmentRate: 0,
        foreignLanguageRate: 0,
      }
    }

    let totalEnrolled = 0
    let totalCapacity = 0
    let foreignLanguageCount = 0

    filteredCourses.forEach((course) => {
      totalEnrolled += course.enrolled || 0
      totalCapacity += course.capacity || 0
      const lang = course.language || ''
      if (lang.includes('영어') || lang.includes('원어')) {
        foreignLanguageCount++
      }
    })

    return {
      totalCourses,
      totalEnrolled,
      avgEnrollmentRate: totalCapacity > 0 ? (totalEnrolled / totalCapacity) * 100 : 0,
      foreignLanguageRate: (foreignLanguageCount / totalCourses) * 100,
    }
  }, [filteredCourses])

  // 3. Compute dynamic chart data based on filtered courses
  const courseTypeData = useMemo<CourseTypeData[]>(() => {
    const typeMap: { [key: string]: { count: number; enrolledSum: number } } = {}
    filteredCourses.forEach((course) => {
      const type = course.course_type || '기타'
      if (!typeMap[type]) {
        typeMap[type] = { count: 0, enrolledSum: 0 }
      }
      typeMap[type].count++
      typeMap[type].enrolledSum += course.enrolled || 0
    })

    return Object.entries(typeMap).map(([courseType, data]) => ({
      courseType,
      count: data.count,
      avgEnrolled: data.count > 0 ? data.enrolledSum / data.count : 0,
    }))
  }, [filteredCourses])

  const teachingMethodData = useMemo(() => {
    const methodMap: { [key: string]: number } = {}
    filteredCourses.forEach((course) => {
      const method = course.teaching_method || '기타/미지정'
      methodMap[method] = (methodMap[method] || 0) + 1
    })
    return Object.entries(methodMap).map(([method, count]) => ({
      method,
      count,
    }))
  }, [filteredCourses])

  const creditData = useMemo(() => {
    const creditMap: { [key: number]: number } = {}
    filteredCourses.forEach((course) => {
      const credit = course.credit || 0
      creditMap[credit] = (creditMap[credit] || 0) + 1
    })
    return Object.entries(creditMap)
      .map(([credit, count]) => ({
        credit: Number(credit),
        count,
      }))
      .sort((a, b) => a.credit - b.credit)
  }, [filteredCourses])

  const dayData = useMemo(() => {
    const dayMap: { [key: string]: number } = {}
    filteredCourses.forEach((course) => {
      const day = course.day_of_week || '기타/미지정'
      dayMap[day] = (dayMap[day] || 0) + 1
    })
    return Object.entries(dayMap).map(([day, count]) => ({
      day,
      count,
    }))
  }, [filteredCourses])

  const timeSlotData = useMemo(() => {
    const slotMap: { [key: string]: number } = {}
    filteredCourses.forEach((course) => {
      const slot = course.time_slot || '기타/미지정'
      slotMap[slot] = (slotMap[slot] || 0) + 1
    })
    return Object.entries(slotMap).map(([slot, count]) => ({
      slot,
      count,
    }))
  }, [filteredCourses])

  // 4. Compute college analysis data dynamically based on initial (unfiltered) list
  const collegeAnalysisData = useMemo<CollegeAnalysis[]>(() => {
    const collegeMap: {
      [key: string]: {
        courseCount: number
        totalEnrolled: number
        totalCapacity: number
        foreignLanguageCount: number
      }
    } = {}

    initialCourses.forEach((course) => {
      const col = course.college || '기타/미정'
      if (!collegeMap[col]) {
        collegeMap[col] = {
          courseCount: 0,
          totalEnrolled: 0,
          totalCapacity: 0,
          foreignLanguageCount: 0,
        }
      }

      collegeMap[col].courseCount++
      collegeMap[col].totalEnrolled += course.enrolled || 0
      collegeMap[col].totalCapacity += course.capacity || 0

      const lang = course.language || ''
      if (lang.includes('영어') || lang.includes('원어')) {
        collegeMap[col].foreignLanguageCount++
      }
    })

    const collegeOrder = [
      '기초교육원', '인문대학', '자연과학대학', '사회과학대학', '글로벌정경대학',
      '공과대학', '정보기술대학', '경영대학', '예술체육대학', '사범대학',
      '도시과학대학', '생명과학기술대학', '융합자유전공대학', '동북아국제통상물류학부', '법학부'
    ]

    const result: CollegeAnalysis[] = []

    collegeOrder.forEach((colName) => {
      const matchedKey = Object.keys(collegeMap).find(
        (k) => k.includes(colName) || colName.includes(k)
      )

      if (matchedKey) {
        const data = collegeMap[matchedKey]
        result.push({
          college: matchedKey,
          courseCount: data.courseCount,
          totalEnrolled: data.totalEnrolled,
          avgEnrollmentRate: data.totalCapacity > 0 ? (data.totalEnrolled / data.totalCapacity) * 100 : 0,
          foreignLanguageRate: data.courseCount > 0 ? (data.foreignLanguageCount / data.courseCount) * 100 : 0,
        })
      } else {
        result.push({
          college: colName,
          courseCount: 0,
          totalEnrolled: 0,
          avgEnrollmentRate: 0,
          foreignLanguageRate: 0,
        })
      }
    })

    Object.keys(collegeMap).forEach((colName) => {
      const alreadyAdded = result.some((r) => r.college === colName)
      const matchesOfficial = collegeOrder.some(
        (official) => colName.includes(official) || official.includes(colName)
      )
      
      if (!alreadyAdded && !matchesOfficial) {
        const data = collegeMap[colName]
        result.push({
          college: colName,
          courseCount: data.courseCount,
          totalEnrolled: data.totalEnrolled,
          avgEnrollmentRate: data.totalCapacity > 0 ? (data.totalEnrolled / data.totalCapacity) * 100 : 0,
          foreignLanguageRate: data.courseCount > 0 ? (data.foreignLanguageCount / data.courseCount) * 100 : 0,
        })
      }
    })

    return result
  }, [initialCourses])

  // Filter handlers (Memoized to prevent children rerendering)
  const handleCollegeClick = useCallback((college: string) => {
    setSelectedCollege(college)
    setSelectedDepartment(undefined)
    setIsSidebarOpen(false) // Close mobile drawer when selection changes
  }, [])

  const handleDepartmentClick = useCallback((college: string, department: string) => {
    setSelectedCollege(college)
    setSelectedDepartment(department)
    setIsSidebarOpen(false) // Close mobile drawer
  }, [])

  const handleResetFilter = useCallback(() => {
    setSelectedCollege(undefined)
    setSelectedDepartment(undefined)
    setIsSidebarOpen(false) // Close mobile drawer
  }, [])

  const handleBreadcrumbClick = useCallback((level: 'home' | 'college', value?: string) => {
    if (level === 'home') {
      handleResetFilter()
    } else if (level === 'college' && value) {
      setSelectedCollege(value)
      setSelectedDepartment(undefined)
    }
  }, [handleResetFilter])

  // Handle AI analysis popup trigger
  const handleAnalyzeClick = useCallback(() => {
    setModalCollege(selectedCollege)
    setModalDepartment(selectedDepartment)
    setIsModalOpen(true)
  }, [selectedCollege, selectedDepartment])

  // Generate target sub-title for the header
  const getSubTitleText = () => {
    if (selectedCollege && selectedDepartment) {
      return `${selectedCollege} > ${selectedDepartment} | ${filteredCourses.length}개 강좌`
    }
    if (selectedCollege) {
      return `${selectedCollege} | ${filteredCourses.length}개 강좌`
    }
    return `2026학년도 1학기 전체 개설 강좌 학술 데이터 분석 리포트`
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen w-full relative">
      {/* Mobile Header Menu Bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white/95 border-b border-slate-200/50 sticky top-0 z-40 backdrop-blur-md">
        <span className="font-extrabold text-slate-800 tracking-tight text-sm">
          INU 대시보드
        </span>
        <MobileMenu
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        />
      </div>

      {/* Sidebar Section & Mobile Drawer Layer */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-72 transform bg-slate-50 p-4 transition-transform duration-300 ease-in-out md:sticky md:top-4 md:h-[calc(100vh-2rem)] md:translate-x-0 md:bg-transparent md:p-4 md:z-auto shrink-0 md:border-r border-slate-200/50 ${
          isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:block'
        }`}
      >
        <Sidebar
          selectedCollege={selectedCollege}
          selectedDepartment={selectedDepartment}
          onCollegeClick={handleCollegeClick}
          onDepartmentClick={handleDepartmentClick}
          onResetFilter={handleResetFilter}
        />
      </div>

      {/* Drawer overlay on Mobile */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Navigation Breadcrumb */}
        <div className="p-4 pb-0">
          <Breadcrumb
            college={selectedCollege}
            department={selectedDepartment}
            onBreadcrumbClick={handleBreadcrumbClick}
          />
        </div>

        <main className="p-4 md:p-6 flex-1 space-y-6">
          {/* Header Title with AI Analysis Button */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/50 pb-4">
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
                {selectedDepartment || selectedCollege || '인천대학교 교과목 현황 대시보드'}
              </h1>
              <p className="text-xs md:text-sm text-slate-400 font-medium mt-1">
                {getSubTitleText()}
              </p>
            </div>
            
            <div className="flex items-center gap-3 self-start md:self-auto">
              <Link
                href="/timetable"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-white/80 border border-slate-200/60 text-slate-700 shadow-sm hover:bg-slate-100 hover:text-brand-blue hover:scale-105 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30 glass-card"
              >
                <span>📅 나의 시간표</span>
                {timetableCount > 0 && (
                  <span className="bg-brand-blue text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                    {timetableCount}
                  </span>
                )}
              </Link>
              <AnalyzeButton
                isLoading={false}
                onClick={handleAnalyzeClick}
                label="AI 강의 분석"
              />
              
              <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-500 bg-white/60 border border-slate-200/50 px-3 py-1.5 rounded-xl glass-card">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                실시간 데이터 연동됨
              </div>
            </div>
          </div>

          {/* Stats Overview Grid */}
          <StatsOverview stats={statistics} />

          {/* 1. Course Type (Bar/Line overlays) + Teaching Method (Pie) & Credit (Donut) charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <CourseTypeChart data={courseTypeData} />
            <div className="space-y-6">
              <TeachingMethodChart data={teachingMethodData} />
              <CreditDistributionChart data={creditData} />
            </div>
          </div>

          {/* 2. Day of Week distribution (Bar) + Time Slot (Area) charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <DayDistributionChart data={dayData} />
            <TimeSlotChart data={timeSlotData} />
          </div>

          {/* 3. College Analysis Table */}
          <div className="mt-6">
            <CollegeAnalysisTable 
              data={collegeAnalysisData} 
              onCollegeClick={handleCollegeClick}
            />
          </div>

          {/* 4. Course Detail Table */}
          <div className="mt-6">
            <CourseDetailTable courses={filteredCourses} />
          </div>
        </main>
      </div>

      {/* AI Analysis Stream Modal */}
      <AnalysisModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        college={modalCollege}
        department={modalDepartment}
        courses={modalCourses}
      />
    </div>
  )
}
