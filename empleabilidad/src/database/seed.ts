import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UserService } from '../user/user.service';
import { UserRole } from '../user/entities/user.entity';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const userService = app.get(UserService);

    try {
        // 🔹 Crear usuario Administrador si no existe
        const adminEmail = 'admin@empleabilidad.com';
        const adminExists = await userService.findByEmail(adminEmail);

        if (!adminExists) {
            await userService.create({
                name: 'Administrador',
                email: adminEmail,
                password: 'Admin123!',
                role: UserRole.ADMIN,
            });
            console.log('✅ Usuario Administrador creado');
        } else {
            console.log('ℹ️  Usuario Administrador ya existe');
        }

        // 🔹 Crear usuario Gestor si no existe
        const gestorEmail = 'gestor@empleabilidad.com';
        const gestorExists = await userService.findByEmail(gestorEmail);

        if (!gestorExists) {
            await userService.create({
                name: 'Gestor de Empleabilidad',
                email: gestorEmail,
                password: 'Gestor123!',
                role: UserRole.GESTOR,
            });
            console.log('✅ Usuario Gestor creado');
        } else {
            console.log('ℹ️  Usuario Gestor ya existe');
        }

        console.log('\n✨ Seeding completado exitosamente\n');
    } catch (error) {
        console.error('❌ Error durante el seeding:', error);
    } finally {
        await app.close();
    }
}

bootstrap();
