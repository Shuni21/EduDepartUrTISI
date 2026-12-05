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
exports.ScheduleHolidayAdminController = exports.ScheduleHolidayDisplayController = void 0;
const common_1 = require("@nestjs/common");
const access_token_guard_1 = require("../auth/guards/access-token.guard");
const schedule_holiday_dto_1 = require("./dto/schedule-holiday.dto");
const education_department_guard_1 = require("./guards/education-department.guard");
const schedule_holiday_service_1 = require("./schedule-holiday.service");
let ScheduleHolidayDisplayController = class ScheduleHolidayDisplayController {
    scheduleHolidayService;
    constructor(scheduleHolidayService) {
        this.scheduleHolidayService = scheduleHolidayService;
    }
    listHolidays() {
        return this.scheduleHolidayService.listHolidays();
    }
};
exports.ScheduleHolidayDisplayController = ScheduleHolidayDisplayController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ScheduleHolidayDisplayController.prototype, "listHolidays", null);
exports.ScheduleHolidayDisplayController = ScheduleHolidayDisplayController = __decorate([
    (0, common_1.Controller)('schedules/holidays'),
    __metadata("design:paramtypes", [schedule_holiday_service_1.ScheduleHolidayService])
], ScheduleHolidayDisplayController);
let ScheduleHolidayAdminController = class ScheduleHolidayAdminController {
    scheduleHolidayService;
    constructor(scheduleHolidayService) {
        this.scheduleHolidayService = scheduleHolidayService;
    }
    createHoliday(dto) {
        return this.scheduleHolidayService.createHoliday(dto);
    }
    updateHoliday(code, dto) {
        return this.scheduleHolidayService.updateHoliday(code, dto);
    }
    deleteHoliday(code) {
        return this.scheduleHolidayService.deleteHoliday(code);
    }
};
exports.ScheduleHolidayAdminController = ScheduleHolidayAdminController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [schedule_holiday_dto_1.CreateScheduleHolidayDto]),
    __metadata("design:returntype", Promise)
], ScheduleHolidayAdminController.prototype, "createHoliday", null);
__decorate([
    (0, common_1.Patch)(':code'),
    __param(0, (0, common_1.Param)('code')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, schedule_holiday_dto_1.UpdateScheduleHolidayDto]),
    __metadata("design:returntype", Promise)
], ScheduleHolidayAdminController.prototype, "updateHoliday", null);
__decorate([
    (0, common_1.Delete)(':code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ScheduleHolidayAdminController.prototype, "deleteHoliday", null);
exports.ScheduleHolidayAdminController = ScheduleHolidayAdminController = __decorate([
    (0, common_1.Controller)('education-department/schedules/holidays'),
    (0, common_1.UseGuards)(access_token_guard_1.AccessTokenGuard, education_department_guard_1.EducationDepartmentGuard),
    __metadata("design:paramtypes", [schedule_holiday_service_1.ScheduleHolidayService])
], ScheduleHolidayAdminController);
//# sourceMappingURL=schedule-holiday.controller.js.map