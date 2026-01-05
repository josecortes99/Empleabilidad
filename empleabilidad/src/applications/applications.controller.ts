import {
    Controller,
    Get,
    Post,
    Delete,
    Param,
    Body,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ApplicationsService } from './applications.service';
import { Application } from './entities/application.entity';
import { CreateApplicationDto } from './dto/create-application.dto';

@Controller('applications')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('access-token')
export class ApplicationsController {
    constructor(private readonly applicationsService: ApplicationsService) { }

    @Get()
    @ApiOperation({ summary: 'Obtener todas las postulaciones' })
    @ApiResponse({
        status: 200,
        description: 'Postulaciones obtenidas correctamente.',
    })
    @Roles('administrador', 'gestor')
    findAll(): Promise<Application[]> {
        return this.applicationsService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obtener postulación por id' })
    @ApiResponse({
        status: 200,
        description: 'Postulación obtenida correctamente.',
    })
    @Roles('administrador', 'gestor')
    findById(@Param('id') id: number): Promise<Application> {
        return this.applicationsService.findById(id);
    }

    @Post()
    @ApiOperation({ summary: 'Crear una postulación' })
    @ApiResponse({
        status: 201,
        description: 'Postulación creada correctamente.',
    })
    @Roles('administrador', 'coder')
    create(@Body() dto: CreateApplicationDto): Promise<Application> {
        return this.applicationsService.create(dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Eliminar una postulación' })
    @ApiResponse({
        status: 200,
        description: 'Postulación eliminada correctamente.',
    })
    @Roles('administrador')
    remove(@Param('id') id: number): Promise<Application> {
        return this.applicationsService.remove(id);
    }
}
