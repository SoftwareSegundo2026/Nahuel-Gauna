import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { Roles } from '../../auth/roles.decorator';
import { RolesGuard } from '../../auth/roles.guard';
import { UserRole } from '../entities/usuario.entity';
import { CreateMedicamentoDto } from './dto/create-medicamento.dto';
import { ListMedicamentosQueryDto } from './dto/list-medicamentos-query.dto';
import {
  MedicamentoResponseDto,
  MedicamentosPageDto,
} from './dto/medicamento-response.dto';
import { UpdateMedicamentoDto } from './dto/update-medicamento.dto';
import { MedicamentosService } from './medicamentos.service';

@ApiTags('Medicamentos')
@Controller('medicamentos')
export class MedicamentosController {
  constructor(private readonly service: MedicamentosService) {}

  @Get()
  @ApiOperation({ summary: 'Lista, filtra y pagina medicamentos' })
  list(@Query() query: ListMedicamentosQueryDto): Promise<MedicamentosPageDto> {
    return this.service.list(query);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crea un medicamento con sus principios activos' })
  @ApiResponse({ status: 201, type: MedicamentoResponseDto })
  create(@Body() input: CreateMedicamentoDto): Promise<MedicamentoResponseDto> {
    return this.service.create(input);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtiene el medicamento con sus lotes' })
  getById(@Param('id', ParseIntPipe) id: number): Promise<MedicamentoResponseDto> {
    return this.service.getById(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualiza un medicamento' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() input: UpdateMedicamentoDto,
  ): Promise<MedicamentoResponseDto> {
    return this.service.update(id, input);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Elimina un medicamento sin lotes asociados' })
  @ApiResponse({ status: 204 })
  async delete(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.service.delete(id);
  }
}
