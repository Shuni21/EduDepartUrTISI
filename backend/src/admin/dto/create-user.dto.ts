import {
    IsEnum,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Max,
    MaxLength,
    Min,
    MinLength,
} from 'class-validator';

import { RoleCode } from '../../users/entities/role.entity';

export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(128, { message: 'Логин слишком длинный' })
    login!: string;

    @IsString()
    @MinLength(8, { message: 'Пароль должен быть не менее 8 символов' })
    @MaxLength(72, { message: 'Пароль должен быть не длиннее 72 символов' })
    password!: string;

    @IsEnum(RoleCode)
    role!: RoleCode;

    @IsString()
    @IsNotEmpty()
    surname!: string;

    @IsString()
    @IsNotEmpty()
    name!: string;

    @IsString()
    @IsOptional()
    patronymic?: string;

    @IsString()
    @IsOptional()
    group?: string;

    @IsString()
    @IsOptional()
    direction?: string;

    @IsString()
    @IsOptional()
    educationForm?: string;

    @IsInt()
    @Min(1)
    @Max(6)
    @IsOptional()
    course?: number;

    @IsInt()
    @IsOptional()
    departmentId?: number;

    @IsString()
    @IsOptional()
    department?: string;

    @IsString()
    @IsOptional()
    position?: string;

    @IsString()
    @IsOptional()
    cabinet?: string;
}
