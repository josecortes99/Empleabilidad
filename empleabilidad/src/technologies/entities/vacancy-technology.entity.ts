import { Entity, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { Vacancy } from '../../vacancies/entities/vacancy.entity';
import { Technology } from './technology.entity';

@Entity('vacancy_technologies')
export class VacancyTechnology {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Vacancy, (vacancy) => vacancy.technologies, {
        onDelete: 'CASCADE',
    })
    vacancy: Vacancy;

    @ManyToOne(() => Technology, (technology) => technology.vacancies, {
        onDelete: 'CASCADE',
    })
    technology: Technology;
}
