import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class LoginDto {
    @IsString()
    @IsNotEmpty({ message: 'Логин не может быть пустым' })
    @MaxLength(128, { message: 'Логин слишком длинный' })
    login!: string;

    @IsString()
    @IsNotEmpty({ message: 'Пароль не может быть пустым' })
    @MaxLength(128, { message: 'Пароль слишком длинный' })
    password!: string;
}
