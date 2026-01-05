import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Enable CORS for frontend
    app.enableCors({
        origin: '*', // En producción, especificar el dominio del frontend
        credentials: true,
    });

    app.useGlobalFilters(new HttpExceptionFilter())

    //Documentacion swagger
    const config = new DocumentBuilder()
        .setTitle('API Ecomerce Riwi-sportsline')
        .setDescription('Documentación de la API con Swagger y JWT')
        .setVersion('1.0')
        .addTag('Ecomerce')
        .addBearerAuth(
            {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Introduce tu token JWT aquí',
            },
            'access-token', // nombre del esquema de seguridad
        )
        .build()
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,            // elimina propiedades no definidas en el DTO
            forbidNonWhitelisted: true, // lanza error si llegan campos extra
            transform: true,            // convierte JSON → DTO
        }),
    );

    app.useGlobalInterceptors(new TransformInterceptor());

    await app.listen(3000);
    console.log('Servidor corriendo en http://localhost:3000');
    console.log('Swagger disponible en http://localhost:3000/api/docs');
}
bootstrap();
