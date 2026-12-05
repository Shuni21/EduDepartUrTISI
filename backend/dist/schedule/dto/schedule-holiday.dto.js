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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateScheduleHolidayDto = exports.CreateScheduleHolidayDto = void 0;
const class_validator_1 = require("class-validator");
const MONTH_DAY_PATTERN = /^\d{2}-\d{2}$/;
const MONTH_DAY_MESSAGE = 'Дата должна быть в формате ММ-ДД';
class CreateScheduleHolidayDto {
    code;
    name;
    endCode;
}
exports.CreateScheduleHolidayDto = CreateScheduleHolidayDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(MONTH_DAY_PATTERN, { message: MONTH_DAY_MESSAGE }),
    __metadata("design:type", String)
], CreateScheduleHolidayDto.prototype, "code", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateScheduleHolidayDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(MONTH_DAY_PATTERN, { message: MONTH_DAY_MESSAGE }),
    __metadata("design:type", Object)
], CreateScheduleHolidayDto.prototype, "endCode", void 0);
class UpdateScheduleHolidayDto {
    name;
    endCode;
}
exports.UpdateScheduleHolidayDto = UpdateScheduleHolidayDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], UpdateScheduleHolidayDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(MONTH_DAY_PATTERN, { message: MONTH_DAY_MESSAGE }),
    __metadata("design:type", Object)
], UpdateScheduleHolidayDto.prototype, "endCode", void 0);
//# sourceMappingURL=schedule-holiday.dto.js.map