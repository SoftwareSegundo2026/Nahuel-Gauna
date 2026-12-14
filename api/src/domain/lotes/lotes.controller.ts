import {
  Body,
  Controller,
  Get,
  Delete,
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
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { Roles } from '../../auth/roles.decorator';
import { RolesGuard } from '../../auth/roles.guard';
import { UserRole } from '../entities/usuario.entity';
import { CreateLoteDto } from './dto/create-lote.dto';
import { ListLotesQueryDto } from './dto/list-lotes-query.dto';
import { LoteResponseDto } from './dto/lote-response.dto';
import { LotesService } from './lotes.service';
import { UpdateLoteDto } from './dto/update-lote.dto';

@ApiTags('Lotes')
@Controller('lotes')
export class LotesController {
  constructor(private readonly service: LotesService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Registra un lote para un medicamento' })
  @ApiResponse({ status: 201, type: LoteResponseDto })
  create(@Body() input: CreateLoteDto): Promise<LoteResponseDto> {
    return this.service.create(input);
  }

  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualiza un lote que no tenga ventas históricas' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, type: LoteResponseDto })
  @ApiResponse({ status: 409, description: 'El lote ya forma parte del historial de ventas' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() input: UpdateLoteDto,
  ): Promise<LoteResponseDto> {
    return this.service.update(id, input);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Elimina un lote que no tenga ventas históricas' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 204, description: 'Lote eliminado' })
  @ApiResponse({ status: 409, description: 'El lote ya forma parte del historial de ventas' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.service.remove(id);
  }

  @Get()
  @ApiOperation({ summary: 'Lista lotes y filtra por medicamento o vencimiento' })
  list(@Query() query: ListLotesQueryDto): Promise<LoteResponseDto[]> {
    return this.service.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulta un lote por identificador' })
  @ApiResponse({ status: 200, type: LoteResponseDto })
  getById(@Param('id', ParseIntPipe) id: number): Promise<LoteResponseDto> {
    return this.service.getById(id);
  }
}
