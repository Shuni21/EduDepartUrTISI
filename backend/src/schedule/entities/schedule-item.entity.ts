import {
    Column,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { Schedule } from './schedule.entity';
import { Subject } from '../../academic/entities/subject.entity';
import { Subgroup } from '../../academic/entities/subgroup.entity';
import { LessonType } from './lesson-type.entity';
import { User } from '../../users/entities/user.entity';
import { Room } from './room.entity';

export enum WeekType {
    EVEN = 'even',
    ODD = 'odd',
}

@Entity('schedule_items')
@Index('IDX_schedule_items_schedule', ['scheduleId'])
@Index('IDX_schedule_items_teacher_week_active', ['teacherId', 'weekStart', 'dayOfWeek'], {
    where: '"isDisabled" = false',
})
@Index('IDX_schedule_items_room_week_active', ['roomId', 'weekStart', 'dayOfWeek'], {
    where: '"isDisabled" = false',
})
@Index('IDX_schedule_items_week_active', ['weekStart', 'dayOfWeek', 'startTime'], {
    where: '"isDisabled" = false',
})
@Index('IDX_schedule_items_slot_active', [
    'weekStart',
    'dayOfWeek',
    'startTime',
    'endTime',
    'subjectId',
    'lessonTypeId',
], {
    where: '"isDisabled" = false',
})
@Index('IDX_schedule_items_subject', ['subjectId'])
@Index('IDX_schedule_items_lesson_type', ['lessonTypeId'])
@Index('IDX_schedule_items_subgroup', ['subgroupId'])
export class ScheduleItem {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    scheduleId!: number;

    @ManyToOne(() => Schedule, (schedule) => schedule.items, { nullable: false, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'scheduleId' })
    schedule!: Schedule;

    @Column()
    subjectId!: number;

    @ManyToOne(() => Subject, (subject) => subject.scheduleItems, { nullable: false })
    @JoinColumn({ name: 'subjectId' })
    subject!: Subject;

    @Column({ nullable: true })
    subgroupId!: number | null;

    @ManyToOne(() => Subgroup, (subgroup) => subgroup.scheduleItems, { nullable: true })
    @JoinColumn({ name: 'subgroupId' })
    subgroup!: Subgroup | null;

    @Column()
    lessonTypeId!: number;

    @ManyToOne(() => LessonType, (lessonType) => lessonType.scheduleItems, { nullable: false })
    @JoinColumn({ name: 'lessonTypeId' })
    lessonType!: LessonType;

    @Column({ nullable: true })
    teacherId!: number | null;

    @ManyToOne(() => User, { nullable: true })
    @JoinColumn({ name: 'teacherId' })
    teacher!: User | null;

    @Column({ nullable: true })
    roomId!: number | null;

    @ManyToOne(() => Room, (room) => room.scheduleItems, { nullable: true })
    @JoinColumn({ name: 'roomId' })
    room!: Room | null;

    @Column({ type: 'smallint' })
    dayOfWeek!: number; // 1–7

    @Column({ type: 'time' })
    startTime!: string;

    @Column({ type: 'time' })
    endTime!: string;

    @Column({ type: 'enum', enum: WeekType, nullable: true })
    weekType!: WeekType | null;

    @Column({ type: 'text', nullable: true })
    comment!: string | null;

    @Column({ type: 'date' })
    weekStart!: string;

    @Column({ type: 'boolean', default: false })
    isDisabled!: boolean;

    @Column({ default: false })
    isSameCellParallel!: boolean;

    @Column({ type: 'varchar', nullable: true })
    teacherPosition!: string | null;

    @Column({ type: 'varchar', nullable: true })
    legacyTeacherName!: string | null;
}