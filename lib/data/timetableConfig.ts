import { DayOfWeek } from '../../types'

export const TIMETABLE_HOURS = Array.from({ length: 12 }, (_, i) => ({
  hour: i + 9,
  label: `${String(i + 9).padStart(2, '0')}:00`
}));

export const TIMETABLE_DAYS: DayOfWeek[] = ['월', '화', '수', '목', '금', '토', '일'];

export const COURSE_COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', 
  '#10b981', '#06b6d4', '#6366f1', '#f97316'
];
