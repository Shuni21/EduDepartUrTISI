import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
    CreateScheduleHolidayDto,
    UpdateScheduleHolidayDto,
} from './dto/schedule-holiday.dto';
import { ScheduleHoliday } from './entities/schedule-holiday.entity';
import type { ScheduleHolidayPayload } from './schedule.gateway';
import { ScheduleNotifierService } from './schedule-notifier.service';

@Injectable()
export class ScheduleHolidayService {
    constructor(
        @InjectRepository(ScheduleHoliday)
        private readonly holidaysRepository: Repository<ScheduleHoliday>,
        private readonly scheduleNotifier: ScheduleNotifierService,
    ) {}

    private toPayload(holiday: ScheduleHoliday): ScheduleHolidayPayload {
        return {
            code: holiday.code,
            endCode: holiday.endCode ?? null,
            name: holiday.name,
            isSystem: holiday.isSystem,
        };
    }

    private normalizeCode(value: string): string {
        const trimmed = value.trim();
        const match = trimmed.match(/^(\d{2})-(\d{2})$/);

        if (!match) {
            throw new BadRequestException(
                'Дата праздника должна быть в формате ММ-ДД',
            );
        }

        const month = Number(match[1]);
        const day = Number(match[2]);

        if (month < 1 || month > 12 || day < 1 || day > 31) {
            throw new BadRequestException('Некорректная дата праздника');
        }

        return trimmed;
    }

    private normalizeEndCode(
        value: string | null | undefined,
        startCode: string,
    ): string | null {
        if (value === undefined || value === null || value.trim() === '') {
            return null;
        }

        const endCode = this.normalizeCode(value);

        // Диапазон из одного дня смысла не имеет — храним как обычный праздник.
        return endCode === startCode ? null : endCode;
    }

    async listHolidays(): Promise<ScheduleHolidayPayload[]> {
        const holidays = await this.holidaysRepository.find({
            order: { code: 'ASC' },
        });

        return holidays.map((holiday) => this.toPayload(holiday));
    }

    async createHoliday(
        dto: CreateScheduleHolidayDto,
    ): Promise<ScheduleHolidayPayload[]> {
        const code = this.normalizeCode(dto.code);

        const existing = await this.holidaysRepository.findOne({
            where: { code },
        });

        if (existing) {
            throw new BadRequestException(
                'Праздник на эту дату уже добавлен',
            );
        }

        await this.holidaysRepository.save(
            this.holidaysRepository.create({
                code,
                endCode: this.normalizeEndCode(dto.endCode, code),
                name: dto.name.trim(),
                isSystem: false,
            }),
        );

        return this.notifyAndList();
    }

    async updateHoliday(
        codeValue: string,
        dto: UpdateScheduleHolidayDto,
    ): Promise<ScheduleHolidayPayload[]> {
        const code = this.normalizeCode(codeValue);
        const holiday = await this.holidaysRepository.findOne({
            where: { code },
        });

        if (!holiday) {
            throw new NotFoundException('Праздник не найден');
        }

        if (holiday.isSystem) {
            throw new BadRequestException(
                'Исходные праздники изменять нельзя',
            );
        }

        holiday.name = dto.name.trim();
        holiday.endCode = this.normalizeEndCode(dto.endCode, code);
        await this.holidaysRepository.save(holiday);

        return this.notifyAndList();
    }

    async deleteHoliday(codeValue: string): Promise<ScheduleHolidayPayload[]> {
        const code = this.normalizeCode(codeValue);
        const holiday = await this.holidaysRepository.findOne({
            where: { code },
        });

        if (!holiday) {
            throw new NotFoundException('Праздник не найден');
        }

        if (holiday.isSystem) {
            throw new BadRequestException(
                'Исходные праздники удалять нельзя',
            );
        }

        await this.holidaysRepository.remove(holiday);

        return this.notifyAndList();
    }

    private async notifyAndList(): Promise<ScheduleHolidayPayload[]> {
        const holidays = await this.listHolidays();
        this.scheduleNotifier.notifyHolidaysUpdated(holidays);

        return holidays;
    }
}
