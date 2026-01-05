import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Application } from '../../applications/entities/application.entity';

export enum UserRole {
    ADMIN = 'administrador',
    GESTOR = 'gestor',
    CODER = 'coder',
}

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 100 })
    name: string;

    @Column({ unique: true })
    email: string;

    @Column()
    password: string;

    @Column({
        type: 'enum',
        enum: UserRole,
        default: UserRole.CODER,
    })
    role: UserRole;

    // 🔹 Relación con postulaciones
    @OneToMany(() => Application, (app) => app.user)
    applications: Application[];
}
