import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { VacancyTechnology } from './vacancy-technology.entity';

@Entity('technologies')
export class Technology {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    name: string;

    @OneToMany(() => VacancyTechnology, (vt) => vt.technology)
    vacancies: VacancyTechnology[];
}
