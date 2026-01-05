import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vacancy } from './entities/vacancy.entity';
import { Technology } from '../technologies/entities/technology.entity';
import { VacancyTechnology } from '../technologies/entities/vacancy-technology.entity';
import { VacanciesService } from './vacancies.service';
import { VacanciesController } from './vacancies.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([Vacancy, Technology, VacancyTechnology]),
    ],
    controllers: [VacanciesController],
    providers: [VacanciesService],
    exports: [VacanciesService],
})
export class VacanciesModule { }
