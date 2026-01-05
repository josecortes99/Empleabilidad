import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Application } from './entities/application.entity';
import { CreateApplicationDto } from './dto/create-application.dto';
import { User } from '../user/entities/user.entity';
import { Vacancy } from '../vacancies/entities/vacancy.entity';

@Injectable()
export class ApplicationsService {
    constructor(
        @InjectRepository(Application)
        private readonly applicationRepository: Repository<Application>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        @InjectRepository(Vacancy)
        private readonly vacancyRepository: Repository<Vacancy>,
    ) { }

    async findAll(): Promise<Application[]> {
        return await this.applicationRepository.find({
            relations: ['user', 'vacancy'],
        });
    }

    async findById(id: number): Promise<Application> {
        const application = await this.applicationRepository.findOne({
            where: { id },
            relations: ['user', 'vacancy'],
        });

        if (!application) {
            throw new NotFoundException('Postulación no encontrada');
        }

        return application;
    }

    async create(dto: CreateApplicationDto): Promise<Application> {
        const { userId, vacancyId } = dto;

        const user = await this.userRepository.findOneBy({ id: userId });
        if (!user) {
            throw new NotFoundException('Usuario no encontrado');
        }

        const vacancy = await this.vacancyRepository.findOne({
            where: { id: vacancyId },
            relations: ['applications'],
        });
        if (!vacancy) {
            throw new NotFoundException('Vacante no encontrada');
        }

        // 🔹 Regla 1: La vacante debe estar activa
        if (!vacancy.isActive) {
            throw new BadRequestException(
                'No puedes postularte a una vacante inactiva',
            );
        }

        // 🔹 Regla 2: No se permite postular si el cupo está completo
        if (vacancy.applications.length >= vacancy.maxApplicants) {
            throw new BadRequestException(
                'La vacante ya alcanzó el cupo máximo de aspirantes',
            );
        }

        // 🔹 Regla 3: Un coder no puede postularse dos veces a la misma vacante
        const exists = await this.applicationRepository.findOne({
            where: {
                user: { id: userId },
                vacancy: { id: vacancyId },
            },
        });

        if (exists) {
            throw new BadRequestException(
                'El usuario ya está postulado a esta vacante',
            );
        }

        // 🔹 Regla 4: Un coder no puede postularse a más de 3 vacantes activas
        const userApplicationsCount = await this.applicationRepository.count({
            where: {
                user: { id: userId },
            },
            relations: ['vacancy'],
        });

        if (userApplicationsCount >= 3) {
            throw new BadRequestException(
                'Has alcanzado el límite máximo de 3 postulaciones activas',
            );
        }

        const application = this.applicationRepository.create({
            user,
            vacancy,
        });

        return await this.applicationRepository.save(application);
    }

    async remove(id: number): Promise<Application> {
        const application = await this.findById(id);
        return await this.applicationRepository.remove(application);
    }
}
