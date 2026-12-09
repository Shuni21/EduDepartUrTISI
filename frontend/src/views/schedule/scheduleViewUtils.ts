import type { ScheduleHoliday } from '@/api/schedule'
import type { TimeSlot } from '@/config/scheduleConstants'
import {
  type DisplayScheduleItem,
  type ScheduleKind,
  getLessonGridClass,
  getLessonTypeLabel,
  resolveLessonGroups,
} from './scheduleOptions'

export type CellLesson = DisplayScheduleItem & {
  groups: string[]
}

export const DAY_TO_OFFSET: Record<string, number> = {
  ПН: 0,
  ВТ: 1,
  СР: 2,
  ЧТ: 3,
  ПТ: 4,
  СБ: 5,
}

export function isMonthDayInHoliday(
  monthDay: string,
  holiday: ScheduleHoliday,
): boolean {
  const start = holiday.code
  const end = holiday.endCode

  if (!end || end === start) {
    return monthDay === start
  }

  if (start <= end) {
    return monthDay >= start && monthDay <= end
  }

  // Диапазон переходит через новый год (например, 30.12 – 05.01).
  return monthDay >= start || monthDay <= end
}

export function normalizePreholidayDayKeys(values: string[]): string[] {
  const normalizedKeys = values
    .filter((value): value is string => typeof value === 'string')
    .map((value) => {
      const legacyParts = value.split('|')
      const legacyDate = legacyParts[3]

      if (legacyDate && /^\d{2}\.\d{2}\.\d{4}$/.test(legacyDate)) {
        return legacyDate
      }

      const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
      if (isoMatch) {
        return `${isoMatch[3]}.${isoMatch[2]}.${isoMatch[1]}`
      }

      return value
    })
    .filter((value) => /^\d{2}\.\d{2}\.\d{4}$/.test(value))

  return Array.from(new Set(normalizedKeys))
}

export function formatDateInput(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')

  return `${date.getFullYear()}-${month}-${day}`
}

export function formatIsoDateForDisplay(value: string): string {
  const [year, month, day] = value.split('-')
  return `${day}.${month}.${year}`
}

export function getSlotStartTimes(slot: TimeSlot): string[] {
  return slot.matchingStartTimes ?? [slot.startTime]
}

export function sortCellLessons(lessons: CellLesson[]): CellLesson[] {
  return [...lessons].sort((left, right) => {
    const leftSubgroup = left.subgroup ?? 99
    const rightSubgroup = right.subgroup ?? 99

    if (leftSubgroup !== rightSubgroup) {
      return leftSubgroup - rightSubgroup
    }

    return left.subject.localeCompare(right.subject, 'ru', { sensitivity: 'base' })
  })
}

export function mapCellLessons(
  lessons: DisplayScheduleItem[],
  scheduleType: ScheduleKind,
): CellLesson[] {
  if (scheduleType === 'consults') {
    return sortCellLessons(lessons.map((lesson) => ({
      ...lesson,
      groups: lesson.teacher ? [lesson.teacher] : [],
    })))
  }

  const groupedLessons = new Map<string, CellLesson>()

  lessons.forEach((lesson) => {
    const key = [
      lesson.day,
      lesson.startTime,
      lesson.endTime,
      lesson.subject,
      lesson.teacher,
      lesson.type,
      lesson.room,
      lesson.subgroup ?? '',
    ].join('|')

    const existingLesson = groupedLessons.get(key)

    if (existingLesson) {
      const mergedGroups = [...new Set([
        ...existingLesson.groups,
        ...resolveLessonGroups(lesson),
      ])]

      existingLesson.groups = mergedGroups
      existingLesson.group = mergedGroups.join(', ')
      existingLesson.linkedGroups = mergedGroups

      return
    }

    groupedLessons.set(key, {
      ...lesson,
      groups: resolveLessonGroups(lesson),
    })
  })

  return sortCellLessons(Array.from(groupedLessons.values()))
}

export function getLessonClass(
  type: string,
  isConsultationSchedule: boolean,
): string {
  if (isConsultationSchedule) {
    return getLessonGridClass(type) || (
      type.toLowerCase().includes('онлайн') ? 'consult-online' : 'consultation'
    )
  }

  return getLessonGridClass(type)
}

export function getTypeName(
  type: string,
  isConsultationSchedule: boolean,
): string {
  return getLessonTypeLabel(type, isConsultationSchedule)
}

export function getLessonMeta(
  lesson: CellLesson,
  scheduleType: ScheduleKind,
): string {
  const subgroupLabel = lesson.subgroup ? `п/гр ${lesson.subgroup} • ` : ''

  if (scheduleType === 'consults') {
    return `${lesson.teacher} • ${lesson.room}`
  }

  if (scheduleType === 'students') {
    return `${subgroupLabel}${lesson.teacher} • ${lesson.room}`
  }

  if (scheduleType === 'auditories') {
    return `${subgroupLabel}${lesson.groups.join(', ')} • ${lesson.teacher}`
  }

  return `${subgroupLabel}${lesson.groups.join(', ')} • ${lesson.room}`
}
