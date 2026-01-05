import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { VacanciesService } from './vacancies.service';
import { Vacancy } from './entities/vacancy.entity';
import { CreateVacancyDto } from './dto/create-vacancies.dto';
import { UpdateVacancyDto } from './dto/update-vacancies.dto';

@Controller('vacancies')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('access-token')
export class VacanciesController {
  constructor(
    private readonly vacanciesService: VacanciesService,
  ) { }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las vacantes' })
  @ApiResponse({
    status: 200,
    description: 'Vacantes obtenidas correctamente.',
  })
  @Roles('administrador', 'coder')
  findAll(): Promise<Vacancy[]> {
    return this.vacanciesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener vacante por id' })
  @ApiResponse({
    status: 200,
    description: 'Vacante obtenida correctamente.',
  })
  @Roles('administrador', 'coder')
  findById(@Param('id') id: number): Promise<Vacancy> {
    return this.vacanciesService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear una vacante' })
  @ApiResponse({
    status: 201,
    description: 'Vacante creada correctamente.',
  })
  @Roles('administrador', 'gestor')
  create(
    @Body() dto: CreateVacancyDto,
  ): Promise<Vacancy> {
    return this.vacanciesService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar una vacante' })
  @ApiResponse({
    status: 200,
    description: 'Vacante actualizada correctamente.',
  })
  @Roles('administrador', 'gestor')
  update(
    @Param('id') id: number,
    @Body() dto: UpdateVacancyDto,
  ): Promise<Vacancy> {
    return this.vacanciesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar una vacante' })
  @ApiResponse({
    status: 200,
    description: 'Vacante eliminada correctamente.',
  })
  @Roles('administrador')
  remove(@Param('id') id: number): Promise<Vacancy> {
    return this.vacanciesService.remove(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Activar/Inactivar una vacante' })
  @ApiResponse({
    status: 200,
    description: 'Estado de la vacante actualizado correctamente.',
  })
  @Roles('administrador', 'gestor')
  toggleStatus(@Param('id') id: number): Promise<Vacancy> {
    return this.vacanciesService.toggleStatus(id);
  }
}
