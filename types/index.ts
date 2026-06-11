// 강좌 정보
export interface Course {
  id: number;
  course_code: string;
  course_name: string;
  college: string;
  department: string;
  credit: number;
  course_type: string;
  teaching_method: string;
  language: string;
  day_of_week: string;
  time_slot: string;
  capacity: number;
  enrolled: number;
  professor: string;
  created_at: string;
  classroom?: string;
  year?: string; // 학년 정보 (예: "1", "2", "3", "4", "전학년")
}


// 통계 정보
export interface Statistics {
  totalCourses: number;
  totalEnrolled: number;
  avgEnrollmentRate: number;
  foreignLanguageRate: number;
}

// 이수구분별 데이터
export interface CourseTypeData {
  courseType: string;
  count: number;
  avgEnrolled: number;
}

// 대학별 분석
export interface CollegeAnalysis {
  college: string;
  courseCount: number;
  totalEnrolled: number;
  avgEnrollmentRate: number;
  foreignLanguageRate: number;
}

// 필터 옵션
export interface FilterOptions {
  college?: string;
  department?: string;
  searchQuery?: string;
  courseType?: string;
  teachingMethod?: string;
  language?: string;
}

// 개별 정원 충원현황 차트 및 테이블 용도
export interface CourseDetailSummary {
  courseCode: string;
  courseName: string;
  professor: string;
  capacity: number;
  enrolled: number;
  enrollmentRate: number;
}

// 시간표 시간 슬롯
export interface TimeSlot {
  hour: number; // 9~20
  label: string; // "09:00", "10:00" 등
}

// 요일 정보
export type DayOfWeek = '월' | '화' | '수' | '목' | '금' | '토' | '일';

// 시간표에 추가된 강좌
export interface ScheduledCourse {
  id: string; // 고유 ID (생성 시 uuid 사용)
  course: Course; // 기존 Course 타입 재사용
  dayOfWeek: DayOfWeek;
  startHour: number;
  endHour: number;
  color?: string; // 시각적 구분용 색상
}

// 시간표 필터
export interface TimetableFilter {
  college?: string;
  department?: string;
  includeGeneral: boolean; // 교양 포함 여부 (기본 true)
}

// 시간표 충돌 정보
export interface ScheduleConflict {
  course1: ScheduledCourse;
  course2: ScheduledCourse;
  reason: string;
}
