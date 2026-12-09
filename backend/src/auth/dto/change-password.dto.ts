import {
    IsBoolean,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class ChangePasswordDto {
    @IsString()
    @IsNotEmpty({ message: 'Введите текущий пароль' })
    @MaxLength(128, { message: 'Текущий пароль слишком длинный' })
    currentPassword!: string;

    @IsString()
    @MinLength(8, { message: 'Новый пароль должен быть не менее 8 символов' })
    // bcrypt использует только первые 72 байта, поэтому более длинный
    // пароль всё равно не даст дополнительной энтропии.
    @MaxLength(72, { message: 'Новый пароль должен быть не длиннее 72 символов' })
    newPassword!: string;

    @IsOptional()
    @IsBoolean()
    logoutAllDevices?: boolean;
}