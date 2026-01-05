import { PartialType } from '@nestjs/mapped-types';
import { CreateVacancyDto } from './create-vacancies.dto';

export class UpdateVacancyDto extends PartialType(CreateVacancyDto) { }
