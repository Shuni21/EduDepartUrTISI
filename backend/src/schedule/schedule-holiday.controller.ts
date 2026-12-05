import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';

import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import {
    CreateScheduleHolidayDto,
    UpdateScheduleHolidayDto,
} from './dto/schedule-holiday.dto';
import { EducationDepartmentGuard } from './guards/education-department.guard';
import { ScheduleHolidayService } from './schedule-holiday.service';
import type { ScheduleHolidayPayload } from './schedule.gateway';

@Controller('schedules/holidays')
export class ScheduleHolidayDisplayController {
    constructor(
        private readonly scheduleHolidayService: ScheduleHolidayService,
    ) {}

    @Get()
    listHolidays(): Promise<ScheduleHolidayPayload[]> {
        return this.scheduleHolidayService.listHolidays();
    }
}

@Controller('education-department/schedules/holidays')
@UseGuards(AccessTokenGuard, EducationDepartmentGuard)
export class ScheduleHolidayAdminController {
    constructor(
        private readonly scheduleHolidayService: ScheduleHolidayService,
    ) {}

    @Post()
    createHoliday(
        @Body() dto: CreateScheduleHolidayDto,
    ): Promise<ScheduleHolidayPayload[]> {
        return this.scheduleHolidayService.createHoliday(dto);
    }

    @Patch(':code')
    updateHoliday(
        @Param('code') code: string,
        @Body() dto: UpdateScheduleHolidayDto,
    ): Promise<ScheduleHolidayPayload[]> {
        return this.scheduleHolidayService.updateHoliday(code, dto);
    }

    @Delete(':code')
    deleteHoliday(
        @Param('code') code: string,
    ): Promise<ScheduleHolidayPayload[]> {
        return this.scheduleHolidayService.deleteHoliday(code);
    }
}
