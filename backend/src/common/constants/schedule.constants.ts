/**
 * Общие константы расписания, используемые и парсером, и сервисами,
 * и генерацией уведомлений. Раньше эти значения дублировались в 5+ файлах.
 */

export interface ScheduleTimeSlot {
    startTime: string;
    endTime: string;
}

/** Короткие названия дней недели (ПН…ВС). */
export const DAY_LABELS: Record<number, string> = {
    1: 'ПН',
    2: 'ВТ',
    3: 'СР',
    4: 'ЧТ',
    5: 'ПТ',
    6: 'СБ',
    7: 'ВС',
};

/** Полные названия дней недели для уведомлений. */
export const DAY_LABELS_FULL: Record<number, string> = {
    1: 'понедельник',
    2: 'вторник',
    3: 'среда',
    4: 'четверг',
    5: 'пятница',
    6: 'суббота',
    7: 'воскресенье',
};

/** Пары будних дней. */
export const WEEKDAY_TIME_SLOTS: readonly ScheduleTimeSlot[] = [
    { startTime: '08:30', endTime: '10:00' },
    { startTime: '10:15', endTime: '11:45' },
    { startTime: '12:00', endTime: '13:30' },
    { startTime: '14:15', endTime: '15:45' },
    { startTime: '16:00', endTime: '17:30' },
    { startTime: '17:40', endTime: '19:05' },
    { startTime: '19:15', endTime: '20:40' },
];

/** Пары субботы. */
export const SATURDAY_TIME_SLOTS: readonly ScheduleTimeSlot[] = [
    { startTime: '08:30', endTime: '10:00' },
    { startTime: '10:15', endTime: '11:45' },
    { startTime: '12:00', endTime: '13:30' },
    { startTime: '13:45', endTime: '15:15' },
    { startTime: '15:30', endTime: '17:00' },
    { startTime: '17:40', endTime: '19:05' },
];

/** Сокращённые пары предпраздничного дня. */
export const PREHOLIDAY_TIME_SLOTS: readonly ScheduleTimeSlot[] = [
    { startTime: '08:30', endTime: '10:00' },
    { startTime: '10:15', endTime: '11:45' },
    { startTime: '12:00', endTime: '13:30' },
    { startTime: '13:45', endTime: '14:45' },
    { startTime: '15:00', endTime: '16:00' },
];

/** Превращает список пар в отображение «номер пары → время». */
export function toPairTimeMap(
    slots: readonly ScheduleTimeSlot[],
): Record<number, ScheduleTimeSlot> {
    return slots.reduce<Record<number, ScheduleTimeSlot>>(
        (acc, slot, index) => {
            acc[index + 1] = slot;
            return acc;
        },
        {},
    );
}

export const WEEKDAY_PAIR_TIMES = toPairTimeMap(WEEKDAY_TIME_SLOTS);
export const SATURDAY_PAIR_TIMES = toPairTimeMap(SATURDAY_TIME_SLOTS);
export const PREHOLIDAY_PAIR_TIMES = toPairTimeMap(PREHOLIDAY_TIME_SLOTS);
