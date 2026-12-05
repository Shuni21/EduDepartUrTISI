import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

const MONTH_DAY_PATTERN = /^\d{2}-\d{2}$/;
const MONTH_DAY_MESSAGE = 'Дата должна быть в формате ММ-ДД';

export class CreateScheduleHolidayDto {
    @IsString()
    @Matches(MONTH_DAY_PATTERN, { message: MONTH_DAY_MESSAGE })
    code!: string;

    @IsString()
    @IsNotEmpty()
    name!: string;

    @IsOptional()
    @IsString()
    @Matches(MONTH_DAY_PATTERN, { message: MONTH_DAY_MESSAGE })
    endCode?: string | null;
}

export class UpdateScheduleHolidayDto {
    @IsString()
    @IsNotEmpty()
    name!: string;

    @IsOptional()
    @IsString()
    @Matches(MONTH_DAY_PATTERN, { message: MONTH_DAY_MESSAGE })
    endCode?: string | null;
}
