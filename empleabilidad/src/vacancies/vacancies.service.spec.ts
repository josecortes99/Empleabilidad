import { Test, TestingModule } from '@nestjs/testing';
import { VacanciesService } from './vacancies.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Vacancy, Modality } from './entities/vacancy.entity';
import { Technology } from '../technologies/entities/technology.entity';
import { VacancyTechnology } from '../technologies/entities/vacancy-technology.entity';
import { Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('VacanciesService', () => {
    let service: VacanciesService;
    let vacancyRepository: Repository<Vacancy>;
    let technologyRepository: Repository<Technology>;
    let vacancyTechnologyRepository: Repository<VacancyTechnology>;

    const mockVacancy: Partial<Vacancy> = {
        id: 1,
        title: 'Backend Developer',
        description: 'Desarrollador backend con experiencia en NestJS',
        seniority: 'Mid-level',
        softSkills: 'Trabajo en equipo, comunicación',
        location: 'Medellín',
        modality: Modality.HYBRID,
        salaryRange: '3000000-4000000',
        company: 'Tech Company',
        maxApplicants: 10,
        isActive: true,
        applications: [],
        technologies: [],
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                VacanciesService,
                {
                    provide: getRepositoryToken(Vacancy),
                    useValue: {
                        find: jest.fn(),
                        findOne: jest.fn(),
                        findOneBy: jest.fn(),
                        create: jest.fn(),
                        save: jest.fn(),
                        remove: jest.fn(),
                    },
                },
                {
                    provide: getRepositoryToken(Technology),
                    useValue: {
                        findByIds: jest.fn(),
                    },
                },
                {
                    provide: getRepositoryToken(VacancyTechnology),
                    useValue: {
                        create: jest.fn(),
                        save: jest.fn(),
                        delete: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<VacanciesService>(VacanciesService);
        vacancyRepository = module.get<Repository<Vacancy>>(
            getRepositoryToken(Vacancy),
        );
        technologyRepository = module.get<Repository<Technology>>(
            getRepositoryToken(Technology),
        );
        vacancyTechnologyRepository = module.get<Repository<VacancyTechnology>>(
            getRepositoryToken(VacancyTechnology),
        );
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        it('should create a vacancy successfully', async () => {
            const createDto = {
                title: 'Backend Developer',
                description: 'Desarrollador backend con experiencia en NestJS',
                seniority: 'Mid-level',
                softSkills: 'Trabajo en equipo',
                location: 'Medellín',
                modality: Modality.HYBRID,
                salaryRange: '3000000-4000000',
                company: 'Tech Company',
                maxApplicants: 10,
                technologyIds: [1, 2],
            };

            jest.spyOn(vacancyRepository, 'create').mockReturnValue(mockVacancy as Vacancy);
            jest.spyOn(vacancyRepository, 'save').mockResolvedValue(mockVacancy as Vacancy);
            jest.spyOn(technologyRepository, 'findByIds').mockResolvedValue([
                { id: 1, name: 'NestJS' } as Technology,
                { id: 2, name: 'TypeScript' } as Technology,
            ]);
            jest.spyOn(vacancyTechnologyRepository, 'create').mockReturnValue({} as VacancyTechnology);
            jest.spyOn(vacancyTechnologyRepository, 'save').mockResolvedValue([] as any);
            jest.spyOn(service, 'findById').mockResolvedValue(mockVacancy as Vacancy);

            const result = await service.create(createDto);

            expect(result).toEqual(mockVacancy);
            expect(vacancyRepository.create).toHaveBeenCalled();
            expect(vacancyRepository.save).toHaveBeenCalled();
        });

        it('should throw BadRequestException if technologies do not exist', async () => {
            const createDto = {
                title: 'Backend Developer',
                description: 'Test',
                seniority: 'Mid-level',
                softSkills: 'Test',
                location: 'Medellín',
                modality: Modality.HYBRID,
                salaryRange: '3000000-4000000',
                company: 'Tech Company',
                maxApplicants: 10,
                technologyIds: [1, 2],
            };

            jest.spyOn(vacancyRepository, 'create').mockReturnValue(mockVacancy as Vacancy);
            jest.spyOn(vacancyRepository, 'save').mockResolvedValue(mockVacancy as Vacancy);
            jest.spyOn(technologyRepository, 'findByIds').mockResolvedValue([
                { id: 1, name: 'NestJS' } as Technology,
            ]); // Solo 1 en vez de 2

            await expect(service.create(createDto)).rejects.toThrow(BadRequestException);
        });
    });

    describe('findById', () => {
        it('should return a vacancy by id', async () => {
            jest.spyOn(vacancyRepository, 'findOne').mockResolvedValue(mockVacancy as Vacancy);

            const result = await service.findById(1);

            expect(result).toEqual(mockVacancy);
            expect(vacancyRepository.findOne).toHaveBeenCalledWith({
                where: { id: 1 },
                relations: ['technologies', 'technologies.technology', 'applications'],
            });
        });

        it('should throw NotFoundException if vacancy does not exist', async () => {
            jest.spyOn(vacancyRepository, 'findOne').mockResolvedValue(null);

            await expect(service.findById(999)).rejects.toThrow(NotFoundException);
        });
    });

    describe('toggleStatus', () => {
        it('should toggle vacancy status from active to inactive', async () => {
            const activeVacancy = { ...mockVacancy, isActive: true } as Vacancy;
            jest.spyOn(service, 'findById').mockResolvedValue(activeVacancy);
            jest.spyOn(vacancyRepository, 'save').mockResolvedValue({ ...activeVacancy, isActive: false });

            const result = await service.toggleStatus(1);

            expect(result.isActive).toBe(false);
            expect(vacancyRepository.save).toHaveBeenCalled();
        });
    });
});
