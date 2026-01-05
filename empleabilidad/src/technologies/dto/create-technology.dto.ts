import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTechnologyDto {
    @ApiProperty({ example: 'NestJS' })
    @IsString()
    @IsNotEmpty()
    name: string;
}
