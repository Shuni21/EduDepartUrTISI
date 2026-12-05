import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddScheduleHolidayEndDate1796000000001 implements MigrationInterface {
    name = 'AddScheduleHolidayEndDate1796000000001';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "schedule_holidays" ADD "endCode" character varying(5)`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "schedule_holidays" DROP COLUMN "endCode"`,
        );
    }
}
