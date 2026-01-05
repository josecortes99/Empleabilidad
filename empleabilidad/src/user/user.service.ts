import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    async findAll(): Promise<User[]> {
        return await this.userRepository.find();
    }

    async findById(id: number): Promise<User> {
        const user = await this.userRepository.findOneBy({ id });
        if (!user) {
            throw new NotFoundException('Usuario no encontrado');
        }
        return user;
    }

    async findByEmail(email: string): Promise<User | null> {
        return await this.userRepository.findOne({ where: { email } });
    }

    async create(dto: CreateUserDto): Promise<User> {
        const exists = await this.userRepository.findOne({
            where: { email: dto.email },
        });

        if (exists) {
            throw new BadRequestException('El email ya está registrado');
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10);

        const user = this.userRepository.create({
            ...dto,
            password: hashedPassword,
        });

        return await this.userRepository.save(user);
    }

    async update(id: number, dto: UpdateUserDto): Promise<User> {
        const user = await this.findById(id);

        if (dto.email && dto.email !== user.email) {
            const emailExists = await this.userRepository.findOne({
                where: { email: dto.email },
            });

            if (emailExists) {
                throw new BadRequestException('El email ya está registrado');
            }
        }

        if (dto.password) {
            dto.password = await bcrypt.hash(dto.password, 10);
        }

        Object.assign(user, dto);
        return await this.userRepository.save(user);
    }

    async remove(id: number): Promise<User> {
        const user = await this.findById(id);
        return await this.userRepository.remove(user);
    }
}
