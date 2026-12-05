"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduleHolidayService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const schedule_holiday_entity_1 = require("./entities/schedule-holiday.entity");
const schedule_notifier_service_1 = require("./schedule-notifier.service");
let ScheduleHolidayService = class ScheduleHolidayService {
    holidaysRepository;
    scheduleNotifier;
    constructor(holidaysRepository, scheduleNotifier) {
        this.holidaysRepository = holidaysRepository;
        this.scheduleNotifier = scheduleNotifier;
    }
    toPayload(holiday) {
        return {
            code: holiday.code,
            endCode: holiday.endCode ?? null,
            name: holiday.name,
            isSystem: holiday.isSystem,
        };
    }
    normalizeCode(value) {
        const trimmed = value.trim();
        const match = trimmed.match(/^(\d{2})-(\d{2})$/);
        if (!match) {
            throw new common_1.BadRequestException('Дата праздника должна быть в формате ММ-ДД');
        }
        const month = Number(match[1]);
        const day = Number(match[2]);
        if (month < 1 || month > 12 || day < 1 || day > 31) {
            throw new common_1.BadRequestException('Некорректная дата праздника');
        }
        return trimmed;
    }
    normalizeEndCode(value, startCode) {
        if (value === undefined || value === null || value.trim() === '') {
            return null;
        }
        const endCode = this.normalizeCode(value);
        return endCode === startCode ? null : endCode;
    }
    async listHolidays() {
        const holidays = await this.holidaysRepository.find({
            order: { code: 'ASC' },
        });
        return holidays.map((holiday) => this.toPayload(holiday));
    }
    async createHoliday(dto) {
        const code = this.normalizeCode(dto.code);
        const existing = await this.holidaysRepository.findOne({
            where: { code },
        });
        if (existing) {
            throw new common_1.BadRequestException('Праздник на эту дату уже добавлен');
        }
        await this.holidaysRepository.save(this.holidaysRepository.create({
            code,
            endCode: this.normalizeEndCode(dto.endCode, code),
            name: dto.name.trim(),
            isSystem: false,
        }));
        return this.notifyAndList();
    }
    async updateHoliday(codeValue, dto) {
        const code = this.normalizeCode(codeValue);
        const holiday = await this.holidaysRepository.findOne({
            where: { code },
        });
        if (!holiday) {
            throw new common_1.NotFoundException('Праздник не найден');
        }
        if (holiday.isSystem) {
            throw new common_1.BadRequestException('Исходные праздники изменять нельзя');
        }
        holiday.name = dto.name.trim();
        holiday.endCode = this.normalizeEndCode(dto.endCode, code);
        await this.holidaysRepository.save(holiday);
        return this.notifyAndList();
    }
    async deleteHoliday(codeValue) {
        const code = this.normalizeCode(codeValue);
        const holiday = await this.holidaysRepository.findOne({
            where: { code },
        });
        if (!holiday) {
            throw new common_1.NotFoundException('Праздник не найден');
        }
        if (holiday.isSystem) {
            throw new common_1.BadRequestException('Исходные праздники удалять нельзя');
        }
        await this.holidaysRepository.remove(holiday);
        return this.notifyAndList();
    }
    async notifyAndList() {
        const holidays = await this.listHolidays();
        this.scheduleNotifier.notifyHolidaysUpdated(holidays);
        return holidays;
    }
};
exports.ScheduleHolidayService = ScheduleHolidayService;
exports.ScheduleHolidayService = ScheduleHolidayService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(schedule_holiday_entity_1.ScheduleHoliday)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        schedule_notifier_service_1.ScheduleNotifierService])
], ScheduleHolidayService);
//# sourceMappingURL=schedule-holiday.service.js.map