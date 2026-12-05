/**
 * Общие константы расписания для фронтенда: дни недели и время пар.
 * Значения синхронизированы с backend/src/common/constants/schedule.constants.ts.
 */

export type TimeSlot = {
  pairNumber: number
  startTime: string
  endTime: string
  matchingStartTimes?: string[]
}

export const days = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ']
export const saturdayDay = 'СБ'
export const weekdayDays = days.filter((day) => day !== saturdayDay)

// Будние дни
export const weekdayTimeSlots: TimeSlot[] = [
  { pairNumber: 1, startTime: '08:30', endTime: '10:00' },
  { pairNumber: 2, startTime: '10:15', endTime: '11:45' },
  { pairNumber: 3, startTime: '12:00', endTime: '13:30' },
  { pairNumber: 4, startTime: '14:15', endTime: '15:45' },
  { pairNumber: 5, startTime: '16:00', endTime: '17:30' },
  { pairNumber: 6, startTime: '17:40', endTime: '19:05' },
  { pairNumber: 7, startTime: '19:15', endTime: '20:40' },
]

// Суббота
export const saturdayTimeSlots: TimeSlot[] = [
  { pairNumber: 1, startTime: '08:30', endTime: '10:00' },
  { pairNumber: 2, startTime: '10:15', endTime: '11:45' },
  { pairNumber: 3, startTime: '12:00', endTime: '13:30' },
  { pairNumber: 4, startTime: '13:45', endTime: '15:15' },
  { pairNumber: 5, startTime: '15:30', endTime: '17:00' },
  { pairNumber: 6, startTime: '17:40', endTime: '19:05' },
]

// Предпраздничный день
export const preholidayTimeSlots: TimeSlot[] = [
  { pairNumber: 1, startTime: '08:30', endTime: '10:00' },
  { pairNumber: 2, startTime: '10:15', endTime: '11:45' },
  { pairNumber: 3, startTime: '12:00', endTime: '13:30' },
  { pairNumber: 4, startTime: '13:45', endTime: '14:45', matchingStartTimes: ['13:45', '14:15'] },
  { pairNumber: 5, startTime: '15:00', endTime: '16:00', matchingStartTimes: ['15:00', '16:00'] },
]

export const times = weekdayTimeSlots.map((slot) => slot.startTime)

export const PAIR_END_TIMES: Record<string, string> = {
  '08:30': '10:00',
  '10:15': '11:45',
  '12:00': '13:30',
  '13:45': '15:15',
  '14:15': '15:45',
  '15:00': '16:00',
  '15:30': '17:00',
  '16:00': '17:30',
  '17:40': '19:05',
  '19:15': '20:40',
}

export const DAY_TO_NUMBER: Record<string, number> = {
  ПН: 1,
  ВТ: 2,
  СР: 3,
  ЧТ: 4,
  ПТ: 5,
  СБ: 6,
}
