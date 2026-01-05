import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Vacancy } from './entities/vacancy.entity';
import { CreateVacancyDto } from './dto/create-vacancies.dto';
import { UpdateVacancyDto } from './dto/update-vacancies.dto';
import { Technology } from '../technologies/entities/technology.entity';
import { VacancyTechnology } from '../technologies/entities/vacancy-technology.entity';

@Injectable()
export class VacanciesService {
    constructor(
        @InjectRepository(Vacancy)
        private readonly vacancyRepository: Repository<Vacancy>,

        @InjectRepository(Technology)
        private readonly technologyRepository: Repository<Technology>,

        @InjectRepository(VacancyTechnology)
        private readonly vacancyTechnologyRepository: Repository<VacancyTechnology>,
    ) { }

    // 🔹 Obtener todas las vacantes
    async findAll(): Promise<Vacancy[]> {
        return await this.vacancyRepository.find({
            relations: [
                'technologies',
                'technologies.technology',
                'applications',
            ],
        });
    }

    // 🔹 Obtener vacante por ID
    async findById(id: number): Promise<Vacancy> {
        const vacancy = await this.vacancyRepository.findOne({
            where: { id },
            relations: [
                'technologies',
                'technologies.technology',
                'applications',
            ],
        });

        if (!vacancy) {
            throw new NotFoundException('Vacante no encontrada');
        }

        return vacancy;
    }

    // 🔹 Crear vacante
    async create(dto: CreateVacancyDto): Promise<Vacancy> {
        const { technologyIds, ...vacancyData } = dto;

        const vacancy = this.vacancyRepository.create(vacancyData);
        const savedVacancy = await this.vacancyRepository.save(vacancy);

        if (technologyIds?.length) {
            const technologies = await this.technologyRepository.findByIds(
                technologyIds,
            );

            if (technologies.length !== technologyIds.length) {
                throw new BadRequestException(
                    'Una o más tecnologías no existen',
                );
            }

            const relations = technologies.map((technology) =>
                this.vacancyTechnologyRepository.create({
                    vacancy: savedVacancy,
                    technology,
                }),
            );

            await this.vacancyTechnologyRepository.save(relations);
        }

        return this.findById(savedVacancy.id);
    }


    // 🔹 Actualizar vacante
    async update(
        id: number,
        dto: UpdateVacancyDto,
    ): Promise<Vacancy> {
        const vacancy = await this.findById(id);

        const { technologyIds, ...updateData } = dto;

        Object.assign(vacancy, updateData);
        await this.vacancyRepository.save(vacancy);

        if (technologyIds) {
            await this.vacancyTechnologyRepository.delete({
                vacancy: { id },
            });

            const technologies = await this.technologyRepository.findByIds(
                technologyIds,
            );

            if (technologies.length !== technologyIds.length) {
                throw new BadRequestException(
                    'Una o más tecnologías no existen',
                );
            }

            const relations = technologies.map((technology) =>
                this.vacancyTechnologyRepository.create({
                    vacancy,
                    technology,
                }),
            );

            await this.vacancyTechnologyRepository.save(relations);
        }

        return this.findById(id);
    }


    // 🔹 Eliminar vacante
    async remove(id: number): Promise<Vacancy> {
        const vacancy = await this.findById(id);
        return await this.vacancyRepository.remove(vacancy);
    }

    // 🔹 Activar/Inactivar vacante
    async toggleStatus(id: number): Promise<Vacancy> {
        const vacancy = await this.findById(id);
        vacancy.isActive = !vacancy.isActive;
        await this.vacancyRepository.save(vacancy);
        return vacancy;
    }
}
