import {
    IsNotEmpty,
    IsString,
    IsEmail,
    MinLength,
    IsEnum,
    IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../user/entities/user.entity';

export class RegisterDto {
    @ApiProperty({
        example: 'Juan Pérez',
        description: 'Nombre del usuario',
    })
    @IsNotEmpty({ message: 'El nombre es obligatorio' })
    @IsString({ message: 'El nombre debe ser un texto' })
    name: string;

    @ApiProperty({
        example: 'usuario@email.com',
        description: 'Correo electrónico del usuario',
    })
    @IsEmail({}, { message: 'El correo no tiene un formato válido' })
    @IsNotEmpty({ message: 'El correo es obligatorio' })
    email: string;

    @ApiProperty({
        example: 'JuanPerez123',
        description: 'Contraseña del usuario',
    })
    @IsString({ message: 'La contraseña debe ser un texto' })
    @MinLength(6, {
        message: 'La contraseña debe tener al menos 6 caracteres',
    })
    password: string;

    @ApiProperty({
        enum: UserRole,
        example: UserRole.CODER,
        description: 'Rol del usuario',
        required: false,
    })
    @IsEnum(UserRole, {
        message: 'El rol debe ser administrador, gestor o coder',
    })
    @IsOptional() // 👈 permite que use el default de la entidad
    role?: UserRole;
}
