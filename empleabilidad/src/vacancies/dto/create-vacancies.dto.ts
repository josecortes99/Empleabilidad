import {
    IsNotEmpty,
    IsString,
    IsEnum,
    IsNumber,
    IsOptional,
    IsArray,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Modality } from '../entities/vacancy.entity';

export class CreateVacancyDto {
    @ApiProperty({ example: 'Backend Developer' })
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiProperty({ example: 'Desarrollador backend con experiencia en NestJS' })
    @IsString()
    @IsNotEmpty()
    description: string;

    @ApiProperty({ example: 'Mid-level' })
    @IsString()
    @IsNotEmpty()
    seniority: string;

    @ApiProperty({ example: 'Trabajo en equipo, comunicación' })
    @IsString()
    @IsNotEmpty()
    softSkills: string;

    @ApiProperty({ example: 'Medellín' })
    @IsString()
    @IsNotEmpty()
    location: string;

    @ApiProperty({ enum: Modality, example: Modality.HYBRID })
    @IsEnum(Modality)
    @IsNotEmpty()
    modality: Modality;

    @ApiProperty({ example: '3000000-4000000' })
    @IsString()
    @IsNotEmpty()
    salaryRange: string;

    @ApiProperty({ example: 'Tech Company' })
    @IsString()
    @IsNotEmpty()
    company: string;

    @ApiProperty({ example: 10 })
    @IsNumber()
    @IsNotEmpty()
    maxApplicants: number;

    @ApiProperty({ example: [1, 2, 3], required: false })
    @IsArray()
    @IsOptional()
    technologyIds?: number[];
}
