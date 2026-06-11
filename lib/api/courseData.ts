import { Course, Statistics, CourseTypeData, CollegeAnalysis, FilterOptions } from '../../types'
import { unstable_cache } from 'next/cache'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// Cached version of fetching all courses (server-side caching)
export const getCachedAllCourses = unstable_cache(
  async () => {
    return getAllCourses()
  },
  ['all-courses-cache-v5'],
  { revalidate: 3600, tags: ['courses'] }
)

export async function getAllCourses(filter?: FilterOptions): Promise<Course[]> {
  try {
    let query = supabase.from('test').select('*').limit(5000)

    if (filter) {
      if (filter.college) {
        // Handle filter mapping back to DB names if needed
        let dbCollege = filter.college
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
      if (filter.department) {
        query = query.eq('학과(부)', filter.department)
      }
      if (filter.courseType) {
        query = query.eq('이수구분', filter.courseType)
      }
      if (filter.teachingMethod) {
        query = query.eq('수업방법', filter.teachingMethod)
      }
      if (filter.language) {
        query = query.eq('원어강의', filter.language === '한국어' ? 'N' : 'Y')
      }
      if (filter.searchQuery) {
        query = query.or(`교과목명.ilike.%${filter.searchQuery}%,학수번호.ilike.%${filter.searchQuery}%,담당교수.ilike.%${filter.searchQuery}%`)
      }
    }

    const { data, error } = await query.order('순번', { ascending: true })

    if (error) throw error

    // test 테이블의 한글 필드를 Course 영문 프로퍼티 규격에 맞춰 맵핑합니다.
    return (data || []).map((row: any) => {
      // 요일 구하기: 시간표(교시)에 담긴 요일 값(예: "[15-119:목(3)]" -> "목") 파싱
      let day = '미지정'
      if (row['시간표(교시)']) {
        const match = row['시간표(교시)'].match(/[월화수목금토일]/)
        if (match) day = match[0]
      }

      // 교시 구하기: 시간표(교시)의 괄호 안 교시 숫자(예: "(3)" -> "3교시") 파싱
      let slot = '미지정'
      if (row['시간표(교시)']) {
        const match = row['시간표(교시)'].match(/\((야?\d+[^)]*)\)/)
        if (match) {
          slot = `${match[1]}교시`
        }
      }

      // 수강률 계산 및 이상치 보정
      const capacity = Number(row['정원']) || 0
      const enrolled = Number(row['수강']) || 0

      // 원어강의 판단 (원어강의 속성이 'Y'이거나 교과목명(영문) 등으로 언어 속성 맵핑)
      const language = row['원어강의'] === 'Y' ? '영어/원어' : '한국어'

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
        teaching_method: row['수업방법'] || '대면', // 기본값 대면
        language,
        day_of_week: day,
        time_slot: slot,
        capacity,
        enrolled,
        professor: row['담당교수'] || '미지정',
        created_at: new Date().toISOString(),
        year: row['학년'] ? String(row['학년']).trim() : undefined
      }
    }) as Course[]


  } catch (error) {
    console.error('Error in getAllCourses:', error)
    return []
  }
}

// 2. 통계 데이터 계산
export async function getStatistics(filter?: FilterOptions): Promise<Statistics> {
  try {
    const courses = await getAllCourses(filter)
    const totalCourses = courses.length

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

    courses.forEach((course) => {
      totalEnrolled += course.enrolled || 0
      totalCapacity += course.capacity || 0
      
      const lang = course.language || ''
      if (lang.includes('영어') || lang.includes('원어')) {
        foreignLanguageCount++
      }
    });

    const avgEnrollmentRate = totalCapacity > 0 ? (totalEnrolled / totalCapacity) * 100 : 0
    const foreignLanguageRate = (foreignLanguageCount / totalCourses) * 100

    return {
      totalCourses,
      totalEnrolled,
      avgEnrollmentRate,
      foreignLanguageRate,
    }
  } catch (error) {
    console.error('Error in getStatistics:', error)
    return {
      totalCourses: 0,
      totalEnrolled: 0,
      avgEnrollmentRate: 0,
      foreignLanguageRate: 0,
    }
  }
}

// 3. 이수구분별 통계
export async function getCourseTypeDistribution(
  filter?: FilterOptions
): Promise<CourseTypeData[]> {
  try {
    const courses = await getAllCourses(filter)
    const distributionMap: { [key: string]: { count: number; enrolledSum: number } } = {}

    courses.forEach((course) => {
      const type = course.course_type || '기타'
      if (!distributionMap[type]) {
        distributionMap[type] = { count: 0, enrolledSum: 0 }
      }
      distributionMap[type].count++
      distributionMap[type].enrolledSum += course.enrolled || 0
    })

    return Object.entries(distributionMap).map(([courseType, data]) => ({
      courseType,
      count: data.count,
      avgEnrolled: data.count > 0 ? data.enrolledSum / data.count : 0,
    }))
  } catch (error) {
    console.error('Error in getCourseTypeDistribution:', error)
    return []
  }
}

// 4. 수업방법 분포
export async function getTeachingMethodDistribution(
  filter?: FilterOptions
): Promise<{ method: string; count: number }[]> {
  try {
    const courses = await getAllCourses(filter)
    const distributionMap: { [key: string]: number } = {}

    courses.forEach((course) => {
      const method = course.teaching_method || '대면'
      distributionMap[method] = (distributionMap[method] || 0) + 1
    })

    return Object.entries(distributionMap).map(([method, count]) => ({
      method,
      count,
    }))
  } catch (error) {
    console.error('Error in getTeachingMethodDistribution:', error)
    return []
  }
}

// 5. 학점 구성
export async function getCreditDistribution(
  filter?: FilterOptions
): Promise<{ credit: number; count: number }[]> {
  try {
    const courses = await getAllCourses(filter)
    const distributionMap: { [key: number]: number } = {}

    courses.forEach((course) => {
      const credit = course.credit || 0
      distributionMap[credit] = (distributionMap[credit] || 0) + 1
    })

    return Object.entries(distributionMap)
      .map(([credit, count]) => ({
        credit: Number(credit),
        count,
      }))
      .sort((a, b) => a.credit - b.credit)
  } catch (error) {
    console.error('Error in getCreditDistribution:', error)
    return []
  }
}

// 6. 요일별 강좌 수
export async function getDayDistribution(
  filter?: FilterOptions
): Promise<{ day: string; count: number }[]> {
  try {
    const courses = await getAllCourses(filter)
    const distributionMap: { [key: string]: number } = {}

    courses.forEach((course) => {
      const day = course.day_of_week || '미지정'
      distributionMap[day] = (distributionMap[day] || 0) + 1
    })

    const dayOrder = ['월', '화', '수', '목', '금', '토', '일', '미지정']
    
    return Object.entries(distributionMap)
      .map(([day, count]) => ({ day, count }))
      .sort((a, b) => {
        let idxA = dayOrder.indexOf(a.day)
        let idxB = dayOrder.indexOf(b.day)
        if (idxA === -1) idxA = 999
        if (idxB === -1) idxB = 999
        return idxA - idxB
      })
  } catch (error) {
    console.error('Error in getDayDistribution:', error)
    return []
  }
}

// 7. 교시별 강좌 수
export async function getTimeSlotDistribution(
  filter?: FilterOptions
): Promise<{ slot: string; count: number }[]> {
  try {
    const courses = await getAllCourses(filter)
    const distributionMap: { [key: string]: number } = {}

    courses.forEach((course) => {
      const slot = course.time_slot || '미지정'
      distributionMap[slot] = (distributionMap[slot] || 0) + 1
    })

    return Object.entries(distributionMap)
      .map(([slot, count]) => ({ slot, count }))
      .sort((a, b) => a.slot.localeCompare(b.slot))
  } catch (error) {
    console.error('Error in getTimeSlotDistribution:', error)
    return []
  }
}

// 8. 대학별 분석 요약
export async function getCollegeAnalysis(): Promise<CollegeAnalysis[]> {
  try {
    const courses = await getAllCourses()
    const collegeMap: {
      [key: string]: {
        courseCount: number
        totalEnrolled: number
        totalCapacity: number
        foreignLanguageCount: number
      }
    } = {}

    courses.forEach((course) => {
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
      '대학본청', '기초교육원', '인문대학', '자연과학대학', '사회과학대학',
      '글로벌정경대학', '공과대학', '정기술대학', '경영대학', '예술체육대학',
      '사범대학', '도시과학대학', '생명과학기술대학', '융합자유전공대학',
      '동북아국제통상물류학부', '법학부'
    ]

    const result: CollegeAnalysis[] = []

    // Add ordered colleges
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

    // Add remaining colleges not in the official ordered list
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
  } catch (error) {
    console.error('Error in getCollegeAnalysis:', error)
    return []
  }
}
