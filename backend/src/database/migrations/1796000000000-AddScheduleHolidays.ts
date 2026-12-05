import { MigrationInterface, QueryRunner } from 'typeorm';

const BASE_HOLIDAYS: Array<[string, string]> = [
    ['01-01', 'Новогодние каникулы'],
    ['01-02', 'Новогодние каникулы'],
    ['01-03', 'Новогодние каникулы'],
    ['01-04', 'Новогодние каникулы'],
    ['01-05', 'Новогодние каникулы'],
    ['01-06', 'Новогодние каникулы'],
    ['01-07', 'Рождество Христово'],
    ['01-08', 'Новогодние каникулы'],
    ['02-23', 'День защитника Отечества'],
    ['03-08', 'Международный женский день'],
    ['05-01', 'Праздник Весны и Труда'],
    ['05-09', 'День Победы'],
    ['06-12', 'День России'],
    ['11-04', 'День народного единства'],
];

export class AddScheduleHolidays1796000000000 implements MigrationInterface {
    name = 'AddScheduleHolidays1796000000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE "schedule_holidays" (` +
            `"id" SERIAL NOT NULL, ` +
            `"code" character varying(5) NOT NULL, ` +
            `"name" character varying(255) NOT NULL, ` +
            `"isSystem" boolean NOT NULL DEFAULT false, ` +
            `"createdAt" TIMESTAMP NOT NULL DEFAULT now(), ` +
            `"updatedAt" TIMESTAMP NOT NULL DEFAULT now(), ` +
            `CONSTRAINT "UQ_schedule_holidays_code" UNIQUE ("code"), ` +
            `CONSTRAINT "PK_schedule_holidays_id" PRIMARY KEY ("id"))`,
        );

        for (const [code, name] of BASE_HOLIDAYS) {
            await queryRunner.query(
                `INSERT INTO "schedule_holidays" ("code", "name", "isSystem") ` +
                `VALUES ($1, $2, true) ON CONFLICT ("code") DO NOTHING`,
                [code, name],
            );
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "schedule_holidays"`);
    }
}
