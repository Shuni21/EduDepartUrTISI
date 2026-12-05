import { CreateScheduleHolidayDto, UpdateScheduleHolidayDto } from './dto/schedule-holiday.dto';
import { ScheduleHolidayService } from './schedule-holiday.service';
import type { ScheduleHolidayPayload } from './schedule.gateway';
export declare class ScheduleHolidayDisplayController {
    private readonly scheduleHolidayService;
    constructor(scheduleHolidayService: ScheduleHolidayService);
    listHolidays(): Promise<ScheduleHolidayPayload[]>;
}
export declare class ScheduleHolidayAdminController {
    private readonly scheduleHolidayService;
    constructor(scheduleHolidayService: ScheduleHolidayService);
    createHoliday(dto: CreateScheduleHolidayDto): Promise<ScheduleHolidayPayload[]>;
    updateHoliday(code: string, dto: UpdateScheduleHolidayDto): Promise<ScheduleHolidayPayload[]>;
    deleteHoliday(code: string): Promise<ScheduleHolidayPayload[]>;
}
