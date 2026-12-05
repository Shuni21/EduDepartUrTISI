import { Repository } from 'typeorm';
import { CreateScheduleHolidayDto, UpdateScheduleHolidayDto } from './dto/schedule-holiday.dto';
import { ScheduleHoliday } from './entities/schedule-holiday.entity';
import type { ScheduleHolidayPayload } from './schedule.gateway';
import { ScheduleNotifierService } from './schedule-notifier.service';
export declare class ScheduleHolidayService {
    private readonly holidaysRepository;
    private readonly scheduleNotifier;
    constructor(holidaysRepository: Repository<ScheduleHoliday>, scheduleNotifier: ScheduleNotifierService);
    private toPayload;
    private normalizeCode;
    private normalizeEndCode;
    listHolidays(): Promise<ScheduleHolidayPayload[]>;
    createHoliday(dto: CreateScheduleHolidayDto): Promise<ScheduleHolidayPayload[]>;
    updateHoliday(codeValue: string, dto: UpdateScheduleHolidayDto): Promise<ScheduleHolidayPayload[]>;
    deleteHoliday(codeValue: string): Promise<ScheduleHolidayPayload[]>;
    private notifyAndList;
}
