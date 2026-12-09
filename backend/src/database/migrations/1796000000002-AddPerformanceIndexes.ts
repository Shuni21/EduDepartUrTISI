import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Индексы под реальные запросы приложения.
 *
 * Postgres не создаёт индексы по внешним ключам автоматически, поэтому
 * фильтрация/join'ы по scheduleId, teacherId, roomId, weekStart и т.п.
 * до этого миграции были обычными Seq Scan по всей таблице.
 */
export class AddPerformanceIndexes1796000000002 implements MigrationInterface {
    name = 'AddPerformanceIndexes1796000000002';

    public async up(queryRunner: QueryRunner): Promise<void> {
        // --- schedule_items -------------------------------------------------

        // Удаление/переимпорт расписания и join по schedule.
        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedule_items_schedule"
             ON "schedule_items" ("scheduleId")`,
        );

        // Расписание преподавателя и проверка конфликтов по преподавателю.
        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedule_items_teacher_week_active"
             ON "schedule_items" ("teacherId", "weekStart", "dayOfWeek")
             WHERE "isDisabled" = false`,
        );

        // Расписание аудитории и проверка конфликтов по аудитории.
        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedule_items_room_week_active"
             ON "schedule_items" ("roomId", "weekStart", "dayOfWeek")
             WHERE "isDisabled" = false`,
        );

        // Выборка пар на неделю/день и сортировка по времени.
        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedule_items_week_active"
             ON "schedule_items" ("weekStart", "dayOfWeek", "startTime")
             WHERE "isDisabled" = false`,
        );

        // Поиск связанных лекций/особых занятий по слоту.
        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedule_items_slot_active"
             ON "schedule_items" ("weekStart", "dayOfWeek", "startTime", "endTime", "subjectId", "lessonTypeId")
             WHERE "isDisabled" = false`,
        );

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedule_items_subject"
             ON "schedule_items" ("subjectId")`,
        );

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedule_items_lesson_type"
             ON "schedule_items" ("lessonTypeId")`,
        );

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedule_items_subgroup"
             ON "schedule_items" ("subgroupId")`,
        );

        // Преподаватели без учётной записи хранятся строкой.
        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedule_items_legacy_teacher"
             ON "schedule_items" (UPPER(TRIM("legacyTeacherName")))
             WHERE "legacyTeacherName" IS NOT NULL`,
        );

        // --- schedules ------------------------------------------------------

        // Поиск активного расписания группы на неделю.
        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedules_group_active_period"
             ON "schedules" ("groupId", "isActive", "validFrom", "validTo")`,
        );

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedules_active_type"
             ON "schedules" ("isActive", "scheduleType")`,
        );

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedules_upload"
             ON "schedules" ("uploadId")`,
        );

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_schedules_teacher"
             ON "schedules" ("teacherId")`,
        );

        // --- groups ---------------------------------------------------------

        // Запросы сравнивают UPPER(TRIM(group.name)), поэтому нужен
        // expression index — обычный индекс по name тут не применим.
        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_groups_name_normalized"
             ON "groups" (UPPER(TRIM("name")))`,
        );

        // --- auth / sessions ------------------------------------------------

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_refresh_tokens_user_active"
             ON "refresh_tokens" ("userId", "isActive")`,
        );

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_refresh_tokens_active_created"
             ON "refresh_tokens" ("isActive", "createdAt" DESC)`,
        );

        // --- notifications / push ------------------------------------------

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_notifications_user_created"
             ON "notifications" ("userId", "createdAt" DESC)`,
        );

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_notifications_user_unread"
             ON "notifications" ("userId")
             WHERE "isRead" = false`,
        );

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_push_subscriptions_user"
             ON "push_subscriptions" ("userId")`,
        );

        // --- профили / консультации ----------------------------------------

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_student_profiles_group_subgroup"
             ON "student_profiles" ("groupId", "subgroupId")`,
        );

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_teacher_profiles_department"
             ON "teacher_profiles" ("departmentId")`,
        );

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_consultations_teacher_week"
             ON "consultations" ("teacherId", "weekStart")`,
        );

        await queryRunner.query(
            `CREATE INDEX IF NOT EXISTS "IDX_consultations_department"
             ON "consultations" ("departmentId")`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        const indexes = [
            'IDX_schedule_items_schedule',
            'IDX_schedule_items_teacher_week_active',
            'IDX_schedule_items_room_week_active',
            'IDX_schedule_items_week_active',
            'IDX_schedule_items_slot_active',
            'IDX_schedule_items_subject',
            'IDX_schedule_items_lesson_type',
            'IDX_schedule_items_subgroup',
            'IDX_schedule_items_legacy_teacher',
            'IDX_schedules_group_active_period',
            'IDX_schedules_active_type',
            'IDX_schedules_upload',
            'IDX_schedules_teacher',
            'IDX_groups_name_normalized',
            'IDX_refresh_tokens_user_active',
            'IDX_refresh_tokens_active_created',
            'IDX_notifications_user_created',
            'IDX_notifications_user_unread',
            'IDX_push_subscriptions_user',
            'IDX_student_profiles_group_subgroup',
            'IDX_teacher_profiles_department',
            'IDX_consultations_teacher_week',
            'IDX_consultations_department',
        ];

        for (const index of indexes) {
            await queryRunner.query(`DROP INDEX IF EXISTS "${index}"`);
        }
    }
}
