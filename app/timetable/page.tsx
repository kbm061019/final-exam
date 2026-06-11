import React from 'react'
import { getCachedAllCourses } from '../../lib/api/courseData'
import TimetableClient from '../../components/timetable/TimetableClient'

export const dynamic = 'force-dynamic'

export default async function TimetablePage() {
  const allCourses = await getCachedAllCourses()
  return <TimetableClient allCourses={allCourses} />
}
