import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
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
import { CreateVentaDto } from './dto/create-venta.dto';
import { VentaResponseDto } from './dto/venta-response.dto';
import { VentasService } from './ventas.service';

@ApiTags('Ventas')
@Controller('ventas')
export class VentasController {
  constructor(private readonly service: VentasService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Registra una venta aplicando FEFO en una transacción' })
  @ApiResponse({ status: 201, type: VentaResponseDto })
  @ApiResponse({ status: 400, description: 'DTO inválido o receta requerida no presentada' })
  @ApiResponse({ status: 401, description: 'Autenticación requerida' })
  @ApiResponse({ status: 403, description: 'Se requiere rol ADMIN' })
  @ApiResponse({ status: 404, description: 'Medicamento u obra social inexistente' })
  @ApiResponse({ status: 409, description: 'Stock vigente insuficiente' })
  create(@Body() input: CreateVentaDto): Promise<VentaResponseDto> {
    return this.service.create(input);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulta una venta con sus detalles y lotes consumidos' })
  @ApiResponse({ status: 200, type: VentaResponseDto })
  @ApiResponse({ status: 404, description: 'Venta inexistente' })
  getById(@Param('id', ParseIntPipe) id: number): Promise<VentaResponseDto> {
    return this.service.getById(id);
  }
}
