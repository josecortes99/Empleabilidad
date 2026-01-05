import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { TechnologiesModule } from './technologies/technologies.module';
import { ApplicationsModule } from './applications/applications.module';
import { VacanciesModule } from './vacancies/vacancies.module';

@Module({
    imports: [
        //  Cargar variables de entorno (.env)
        ConfigModule.forRoot({
            isGlobal: true, // disponible en toda la app
            envFilePath: '.env', // especifica la ruta del archivo
        }),

        //  Conexión a PostgreSQL con TypeORM
        TypeOrmModule.forRoot({
            type: 'postgres',
            host: process.env.DB_HOST,
            port: parseInt(process.env.DB_PORT || '5432', 10),
            username: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            autoLoadEntities: true, // carga entidades automáticamente
            synchronize: true, //  crea tablas automáticamente (solo en desarrollo)
        }),

        UserModule,
        AuthModule,
        TechnologiesModule,
        ApplicationsModule,
        VacanciesModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule { }
