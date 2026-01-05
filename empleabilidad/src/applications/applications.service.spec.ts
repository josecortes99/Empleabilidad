import { Test, TestingModule } from '@nestjs/testing';
import { ApplicationsService } from './applications.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Application } from './entities/application.entity';
import { User, UserRole } from '../user/entities/user.entity';
import { Vacancy, Modality } from '../vacancies/entities/vacancy.entity';
import { Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('ApplicationsService', () => {
    let service: ApplicationsService;
    let applicationRepository: Repository<Application>;
    let userRepository: Repository<User>;
    let vacancyRepository: Repository<Vacancy>;

    const mockUser: User = {
        id: 1,
        name: 'Juan Pérez',
        email: 'juan@example.com',
        password: 'hashedpassword',
        role: UserRole.CODER,
        applications: [],
    };

    const mockVacancy: Vacancy = {
        id: 1,
        title: 'Backend Developer',
        description: 'Test',
        seniority: 'Mid-level',
        softSkills: 'Test',
        location: 'Medellín',
        modality: Modality.HYBRID,
        salaryRange: '3000000-4000000',
        company: 'Tech Company',
        maxApplicants: 5,
        isActive: true,
        createdAt: new Date(),
        applications: [],
        technologies: [],
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ApplicationsService,
                {
                    provide: getRepositoryToken(Application),
                    useValue: {
                        find: jest.fn(),
                        findOne: jest.fn(),
                        create: jest.fn(),
                        save: jest.fn(),
                        remove: jest.fn(),
                        count: jest.fn(),
                    },
                },
                {
                    provide: getRepositoryToken(User),
                    useValue: {
                        findOneBy: jest.fn(),
                    },
                },
                {
                    provide: getRepositoryToken(Vacancy),
                    useValue: {
                        findOne: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<ApplicationsService>(ApplicationsService);
        applicationRepository = module.get<Repository<Application>>(
            getRepositoryToken(Application),
        );
        userRepository = module.get<Repository<User>>(getRepositoryToken(User));
        vacancyRepository = module.get<Repository<Vacancy>>(
            getRepositoryToken(Vacancy),
        );
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        it('should create an application successfully', async () => {
            const dto = { userId: 1, vacancyId: 1 };
            const mockApplication = {
                id: 1,
                user: mockUser,
                vacancy: mockVacancy,
                appliedAt: new Date(),
            };

            jest.spyOn(userRepository, 'findOneBy').mockResolvedValue(mockUser);
            jest.spyOn(vacancyRepository, 'findOne').mockResolvedValue(mockVacancy);
            jest.spyOn(applicationRepository, 'findOne').mockResolvedValue(null);
            jest.spyOn(applicationRepository, 'count').mockResolvedValue(0);
            jest.spyOn(applicationRepository, 'create').mockReturnValue(mockApplication as Application);
            jest.spyOn(applicationRepository, 'save').mockResolvedValue(mockApplication as Application);

            const result = await service.create(dto);

            expect(result).toEqual(mockApplication);
            expect(applicationRepository.save).toHaveBeenCalled();
        });

        it('should throw NotFoundException if user does not exist', async () => {
            const dto = { userId: 999, vacancyId: 1 };
            jest.spyOn(userRepository, 'findOneBy').mockResolvedValue(null);

            await expect(service.create(dto)).rejects.toThrow(NotFoundException);
        });

        it('should throw NotFoundException if vacancy does not exist', async () => {
            const dto = { userId: 1, vacancyId: 999 };
            jest.spyOn(userRepository, 'findOneBy').mockResolvedValue(mockUser);
            jest.spyOn(vacancyRepository, 'findOne').mockResolvedValue(null);

            await expect(service.create(dto)).rejects.toThrow(NotFoundException);
        });

        it('should throw BadRequestException if vacancy is inactive', async () => {
            const dto = { userId: 1, vacancyId: 1 };
            const inactiveVacancy = { ...mockVacancy, isActive: false };

            jest.spyOn(userRepository, 'findOneBy').mockResolvedValue(mockUser);
            jest.spyOn(vacancyRepository, 'findOne').mockResolvedValue(inactiveVacancy);

            await expect(service.create(dto)).rejects.toThrow(BadRequestException);
            await expect(service.create(dto)).rejects.toThrow('No puedes postularte a una vacante inactiva');
        });

        it('should throw BadRequestException if vacancy has reached max applicants', async () => {
            const dto = { userId: 1, vacancyId: 1 };
            const fullVacancy = {
                ...mockVacancy,
                applications: new Array(5).fill({}),
            };

            jest.spyOn(userRepository, 'findOneBy').mockResolvedValue(mockUser);
            jest.spyOn(vacancyRepository, 'findOne').mockResolvedValue(fullVacancy as Vacancy);

            await expect(service.create(dto)).rejects.toThrow(BadRequestException);
            await expect(service.create(dto)).rejects.toThrow('La vacante ya alcanzó el cupo máximo de aspirantes');
        });

        it('should throw BadRequestException if user already applied to the vacancy', async () => {
            const dto = { userId: 1, vacancyId: 1 };
            const existingApplication = {
                id: 1,
                user: mockUser,
                vacancy: mockVacancy,
            };

            jest.spyOn(userRepository, 'findOneBy').mockResolvedValue(mockUser);
            jest.spyOn(vacancyRepository, 'findOne').mockResolvedValue(mockVacancy);
            jest.spyOn(applicationRepository, 'findOne').mockResolvedValue(existingApplication as Application);

            await expect(service.create(dto)).rejects.toThrow(BadRequestException);
            await expect(service.create(dto)).rejects.toThrow('El usuario ya está postulado a esta vacante');
        });

        it('should throw BadRequestException if user has 3 active applications', async () => {
            const dto = { userId: 1, vacancyId: 1 };

            jest.spyOn(userRepository, 'findOneBy').mockResolvedValue(mockUser);
            jest.spyOn(vacancyRepository, 'findOne').mockResolvedValue(mockVacancy);
            jest.spyOn(applicationRepository, 'findOne').mockResolvedValue(null);
            jest.spyOn(applicationRepository, 'count').mockResolvedValue(3);

            await expect(service.create(dto)).rejects.toThrow(BadRequestException);
            await expect(service.create(dto)).rejects.toThrow('Has alcanzado el límite máximo de 3 postulaciones activas');
        });
    });
});
