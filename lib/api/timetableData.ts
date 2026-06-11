import { createClient } from '../supabase/client'
import { Course, DayOfWeek, TimetableFilter, ScheduledCourse, ScheduleConflict } from '../../types'

// Helper to map DB row to Course structure
function mapRowToCourse(row: any): Course {
  let day = '미지정'
  if (row['시간표(교시)']) {
    const match = row['시간표(교시)'].match(/[월화수목금토일]/)
    if (match) day = match[0]
  }

  let slot = '미지정'
  if (row['시간표(교시)']) {
    const match = row['시간표(교시)'].match(/\((야?\d+[^)]*)\)/)
    if (match) {
      slot = `${match[1]}교시`
    }
  }

  const capacity = Number(row['정원']) || 0
  const enrolled = Number(row['수강']) || 0
  const language = row['원어강의'] === 'Y' ? '영어/원어' : '한국어'

  // Extract classroom: e.g. "[15-119:목(3)]" -> "15-119"
  let classroom = '미지정'
  if (row['시간표(교시)']) {
    const match = row['시간표(교시)'].match(/\[([^:]+):/)
    if (match) {
      classroom = match[1]
    }
  }

  // 대학 및 학과명 표준화 매핑
  const rawCol = row['대학(원)'] || '기타/미정'
  const rawDept = row['학과(부)'] || '기타/미정'
  let college = rawCol
  if (rawCol === '단과대구분없음(법학)') {
    college = '법학부'
  } else if (rawCol === '단과대구분없음') {
    if (['동북아국제통상전공', 'IBE전공', '스마트물류공학전공'].includes(rawDept)) {
      college = '동북아국제통상물류학부'
    }
  } else if (rawCol === '교양') {
    college = '기초교육원'
  }

  return {
    id: Number(row['순번']) || 0,
    course_code: row['학수번호'] || '',
    course_name: row['교과목명'] || '',
    college,
    department: rawDept,
    credit: Number(row['학점']) || 0,
    course_type: row['이수구분'] || '기타',
    teaching_method: row['수업방법'] || '대면',
    language,
    day_of_week: day,
    time_slot: slot,
    capacity,
    enrolled,
    professor: row['담당교수'] || '미지정',
    created_at: new Date().toISOString(),
    classroom,
    year: row['학년'] ? String(row['학년']).trim() : undefined
  }
}


// 1. 특정 요일과 시간에 개설된 강좌 조회 (Supabase test 테이블)
export async function getCoursesByTimeAndDay(
  day: DayOfWeek,
  hour: number,
  filter: TimetableFilter
): Promise<Course[]> {
  try {
    const supabase = createClient()
    let query = supabase.from('test').select('*').limit(5000)

    // Apply basic college filtering on database query to reduce in-memory load
    if (filter.college) {
      const dbCollege = filter.college
      if (dbCollege === '법학부') {
        query = query.eq('대학(원)', '단과대구분없음(법학)')
      } else if (dbCollege === '동북아국제통상물류학부') {
        query = query.eq('대학(원)', '단과대구분없음')
      } else if (dbCollege === '기초교육원') {
        query = query.eq('대학(원)', '교양')
      } else {
        query = query.eq('대학(원)', dbCollege)
      }
    }

    const { data, error } = await query

    if (error) throw error

    let courses = (data || []).map(mapRowToCourse)

    // Filter by college and includeGeneral in memory (to handle mapped values accurately)
    if (filter.college) {
      courses = courses.filter(c => {
        const isSelectedCollege = c.college === filter.college
        const isGeneral = c.college === '기초교육원' || c.department === '교양'
        if (filter.includeGeneral) {
          return isSelectedCollege || isGeneral
        }
        return isSelectedCollege
      })
    } else {
      if (!filter.includeGeneral) {
        courses = courses.filter(c => c.college !== '기초교육원' && c.department !== '교양')
      }
    }

    // Filter by department in memory
    if (filter.department) {
      courses = courses.filter(c => {
        const isSelectedDept = c.department === filter.department
        const isGeneral = c.college === '기초교육원' || c.department === '교양'
        if (filter.includeGeneral) {
          return isSelectedDept || isGeneral
        }
        return isSelectedDept
      })
    }

    // Filter by day and hour crossing check
    return courses.filter(c => {
      const rawSlot = (data || []).find((row: any) => Number(row['순번']) === c.id)?.['시간표(교시)'] || ''
      const parsed = parseTimeSlot(rawSlot)
      if (!parsed.days.includes(day)) return false
      return parsed.startHour <= hour && parsed.endHour > hour
    })

  } catch (error) {
    console.error('Error in getCoursesByTimeAndDay:', error)
    return []
  }
}

// 2. "월수09:00-10:00" 등 시간표 교시 포맷 파싱
export function parseTimeSlot(timeSlot: string): { startHour: number; endHour: number; days: DayOfWeek[] } {
  if (!timeSlot || timeSlot === '미지정') {
    return { startHour: 0, endHour: 0, days: [] }
  }

  const days: DayOfWeek[] = []
  const dayMatches = timeSlot.match(/[월화수목금토일]/g)
  if (dayMatches) {
    dayMatches.forEach(d => {
      if (!days.includes(d as DayOfWeek)) {
        days.push(d as DayOfWeek)
      }
    })
  }

  // Case 1: hh:mm-hh:mm (e.g., "09:30-11:00")
  const timeRegex = /(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/
  const timeMatch = timeSlot.match(timeRegex)
  if (timeMatch) {
    const startH = parseInt(timeMatch[1], 10)
    const endH = parseInt(timeMatch[3], 10)
    const endM = parseInt(timeMatch[4], 10)
    
    const endHour = endM > 0 ? endH + 1 : endH
    return { startHour: startH, endHour, days }
  }

  // Case 2: Period Numbers inside parenthesis (e.g., "목(3-4)" or "월(9,10)")
  const parenRegex = /\(([^)]+)\)/
  const parenMatch = timeSlot.match(parenRegex)
  if (parenMatch) {
    const content = parenMatch[1]
    const numbers = content.match(/\d+/g)
    if (numbers && numbers.length > 0) {
      const periods = numbers.map(n => parseInt(n, 10))
      const minPeriod = Math.min(...periods)
      const maxPeriod = Math.max(...periods)

      // Mapping INU period to actual hour
      const periodStartMap: Record<number, number> = {
        1: 9, 2: 10, 3: 11, 4: 12, 5: 13, 6: 14, 7: 15, 8: 16, 9: 17, 10: 18, 11: 19, 12: 20
      }
      const periodEndMap: Record<number, number> = {
        1: 10, 2: 11, 3: 12, 4: 13, 5: 14, 6: 15, 7: 16, 8: 17, 9: 18, 10: 19, 11: 20, 12: 21
      }

      const startHour = periodStartMap[minPeriod] || 9
      const endHour = periodEndMap[maxPeriod] || (startHour + 1)
      return { startHour, endHour, days }
    }
  }

  return { startHour: 9, endHour: 10, days }
}

// 3. 시간표 중복/충돌 검사
export function checkScheduleConflict(
  schedule: ScheduledCourse[],
  newCourse: ScheduledCourse
): ScheduleConflict | null {
  for (const item of schedule) {
    // Check if same day and times overlap
    if (item.dayOfWeek === newCourse.dayOfWeek) {
      const overlap = item.startHour < newCourse.endHour && newCourse.startHour < item.endHour
      if (overlap) {
        return {
          course1: item,
          course2: newCourse,
          reason: `[${item.course.course_name}] 강좌와 ${item.dayOfWeek}요일 시간대(${item.startHour}시~${item.endHour}시)가 겹칩니다.`
        }
      }
    }
  }
  return null
}

// 4. 시간표 통계 및 분석 계산
export function calculateTimetableStats(schedule: ScheduledCourse[]) {
  const totalCredits = schedule.reduce((acc, curr) => acc + (curr.course.credit || 0), 0)

  // Initialize weekly hours and empty hours per day
  const days: DayOfWeek[] = ['월', '화', '수', '목', '금', '토', '일']
  const dayHours: Record<DayOfWeek, number> = {
    '월': 0, '화': 0, '수': 0, '목': 0, '금': 0, '토': 0, '일': 0
  }
  const emptyHours: Record<DayOfWeek, number> = {
    '월': 0, '화': 0, '수': 0, '목': 0, '금': 0, '토': 0, '일': 0
  }

  // Calculate hours per day
  schedule.forEach(c => {
    const hours = c.endHour - c.startHour
    dayHours[c.dayOfWeek] = (dayHours[c.dayOfWeek] || 0) + hours
  })

  // Calculate empty hours (gaps between classes) for each day
  days.forEach(day => {
    const dayClasses = schedule
      .filter(c => c.dayOfWeek === day)
      .sort((a, b) => a.startHour - b.startHour)

    if (dayClasses.length > 1) {
      let gaps = 0
      for (let i = 0; i < dayClasses.length - 1; i++) {
        const currentEnd = dayClasses[i].endHour
        const nextStart = dayClasses[i + 1].startHour
        if (nextStart > currentEnd) {
          gaps += (nextStart - currentEnd)
        }
      }
      emptyHours[day] = gaps
    }
  })

  const totalEmptyHours = Object.values(emptyHours).reduce((acc, curr) => acc + curr, 0)

  return {
    totalCredits,
    dayHours,
    emptyHours,
    totalEmptyHours
  }
}
