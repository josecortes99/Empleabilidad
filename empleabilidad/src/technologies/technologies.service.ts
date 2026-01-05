import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Technology } from './entities/technology.entity';
import { CreateTechnologyDto } from './dto/create-technology.dto';
import { UpdateTechnologyDto } from './dto/update-technology.dto';

@Injectable()
export class TechnologiesService {
    constructor(
        @InjectRepository(Technology)
        private readonly technologyRepository: Repository<Technology>,
    ) { }

    async findAll(): Promise<Technology[]> {
        return await this.technologyRepository.find();
    }

    async findById(id: number): Promise<Technology> {
        const technology = await this.technologyRepository.findOneBy({ id });
        if (!technology) {
            throw new NotFoundException('Tecnología no encontrada');
        }
        return technology;
    }

    async create(dto: CreateTechnologyDto): Promise<Technology> {
        const exists = await this.technologyRepository.findOne({
            where: { name: dto.name },
        });

        if (exists) {
            throw new BadRequestException('La tecnología ya existe');
        }

        const technology = this.technologyRepository.create(dto);
        return await this.technologyRepository.save(technology);
    }

    async update(id: number, dto: UpdateTechnologyDto): Promise<Technology> {
        const technology = await this.findById(id);

        if (dto.name && dto.name !== technology.name) {
            const exists = await this.technologyRepository.findOne({
                where: { name: dto.name },
            });

            if (exists) {
                throw new BadRequestException('El nombre de la tecnología ya existe');
            }
        }

        Object.assign(technology, dto);
        return await this.technologyRepository.save(technology);
    }

    async remove(id: number): Promise<Technology> {
        const technology = await this.findById(id);
        return await this.technologyRepository.remove(technology);
    }
}
