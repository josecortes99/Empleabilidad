import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Param,
    Body,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { TechnologiesService } from './technologies.service';
import { Technology } from './entities/technology.entity';
import { CreateTechnologyDto } from './dto/create-technology.dto';
import { UpdateTechnologyDto } from './dto/update-technology.dto';

@Controller('technologies')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('access-token')
export class TechnologiesController {
    constructor(private readonly technologiesService: TechnologiesService) { }

    @Get()
    @ApiOperation({ summary: 'Obtener todas las tecnologías' })
    @ApiResponse({
        status: 200,
        description: 'Tecnologías obtenidas correctamente.',
    })
    @Roles('administrador', 'gestor', 'coder')
    findAll(): Promise<Technology[]> {
        return this.technologiesService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obtener tecnología por id' })
    @ApiResponse({
        status: 200,
        description: 'Tecnología obtenida correctamente.',
    })
    @Roles('administrador', 'gestor')
    findById(@Param('id') id: number): Promise<Technology> {
        return this.technologiesService.findById(id);
    }

    @Post()
    @ApiOperation({ summary: 'Crear una tecnología' })
    @ApiResponse({
        status: 201,
        description: 'Tecnología creada correctamente.',
    })
    @Roles('administrador', 'gestor')
    create(@Body() dto: CreateTechnologyDto): Promise<Technology> {
        return this.technologiesService.create(dto);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Actualizar una tecnología' })
    @ApiResponse({
        status: 200,
        description: 'Tecnología actualizada correctamente.',
    })
    @Roles('administrador', 'gestor')
    update(
        @Param('id') id: number,
        @Body() dto: UpdateTechnologyDto,
    ): Promise<Technology> {
        return this.technologiesService.update(id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Eliminar una tecnología' })
    @ApiResponse({
        status: 200,
        description: 'Tecnología eliminada correctamente.',
    })
    @Roles('administrador')
    remove(@Param('id') id: number): Promise<Technology> {
        return this.technologiesService.remove(id);
    }
}
