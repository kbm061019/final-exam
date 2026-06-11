import React from 'react'
import DashboardClient from '../components/DashboardClient'
import { getCachedAllCourses } from '../lib/api/courseData'

export const dynamic = 'force-dynamic'

export default async function Home() {
  // Initial server-side data fetch
  const allCourses = await getCachedAllCourses()

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      <DashboardClient initialCourses={allCourses} />
    </div>
  )
}
