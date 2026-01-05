import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Technology } from './entities/technology.entity';
import { VacancyTechnology } from './entities/vacancy-technology.entity';
import { TechnologiesService } from './technologies.service';
import { TechnologiesController } from './technologies.controller';

@Module({
    imports: [TypeOrmModule.forFeature([Technology, VacancyTechnology])],
    controllers: [TechnologiesController],
    providers: [TechnologiesService],
    exports: [TechnologiesService],
})
export class TechnologiesModule { }
