import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToMany,
    CreateDateColumn,
} from 'typeorm';
import { Application } from '../../applications/entities/application.entity';
import { VacancyTechnology } from '../../technologies/entities/vacancy-technology.entity';

export enum Modality {
    REMOTE = 'remote',
    HYBRID = 'hybrid',
    ONSITE = 'onsite',
}

@Entity('vacancies')
export class Vacancy {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    title: string;

    @Column('text')
    description: string;

    @Column()
    seniority: string;

    @Column()
    softSkills: string;

    @Column()
    location: string;

    @Column({
        type: 'enum',
        enum: Modality,
    })
    modality: Modality;

    @Column()
    salaryRange: string;

    @Column()
    company: string;

    @Column()
    maxApplicants: number;

    @Column({ default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    // 🔹 Postulaciones
    @OneToMany(() => Application, (app) => app.vacancy)
    applications: Application[];

    // 🔹 Tecnologías (N:N)
    @OneToMany(() => VacancyTechnology, (vt) => vt.vacancy, {
        cascade: true,
    })
    technologies: VacancyTechnology[];
}
