"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddScheduleHolidayEndDate1796000000001 = void 0;
class AddScheduleHolidayEndDate1796000000001 {
    name = 'AddScheduleHolidayEndDate1796000000001';
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE "schedule_holidays" ADD "endCode" character varying(5)`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "schedule_holidays" DROP COLUMN "endCode"`);
    }
}
exports.AddScheduleHolidayEndDate1796000000001 = AddScheduleHolidayEndDate1796000000001;
//# sourceMappingURL=1796000000001-AddScheduleHolidayEndDate.js.map