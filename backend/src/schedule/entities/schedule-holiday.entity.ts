import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from 'typeorm';

@Entity('schedule_holidays')
@Unique(['code'])
export class ScheduleHoliday {
    @PrimaryGeneratedColumn()
    id!: number;

    /** Дата праздника в формате ММ-ДД (повторяется каждый год). */
    @Column({ type: 'varchar', length: 5 })
    code!: string;

    /** Необязательная дата окончания диапазона в формате ММ-ДД. */
    @Column({ type: 'varchar', length: 5, nullable: true })
    endCode!: string | null;

    @Column({ type: 'varchar', length: 255 })
    name!: string;

    /** Исходные (законодательные) праздники нельзя удалять или переименовывать. */
    @Column({ type: 'boolean', default: false })
    isSystem!: boolean;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
