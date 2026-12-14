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
import { CreateObraSocialDto } from './dto/create-obra-social.dto';
import { ObraSocialResponseDto } from './dto/obra-social-response.dto';
import { UpdateObraSocialDto } from './dto/update-obra-social.dto';
import { ObrasSocialesService } from './obras-sociales.service';

@ApiTags('Obras sociales')
@Controller('obras-sociales')
export class ObrasSocialesController {
  constructor(private readonly service: ObrasSocialesService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crea una obra social' })
  @ApiResponse({ status: 201, type: ObraSocialResponseDto })
  @ApiResponse({ status: 400, description: 'Descuento fuera de 0–100 o DTO inválido' })
  @ApiResponse({ status: 409, description: 'El nombre ya existe' })
  create(@Body() input: CreateObraSocialDto): Promise<ObraSocialResponseDto> {
    return this.service.create(input);
  }

  @Get()
  @ApiOperation({ summary: 'Lista las obras sociales y sus descuentos' })
  @ApiResponse({ status: 200, type: ObraSocialResponseDto, isArray: true })
  list(): Promise<ObraSocialResponseDto[]> {
    return this.service.list();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulta una obra social por identificador' })
  @ApiResponse({ status: 200, type: ObraSocialResponseDto })
  getById(@Param('id', ParseIntPipe) id: number): Promise<ObraSocialResponseDto> {
    return this.service.getById(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualiza nombre o descuento de una obra social' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, type: ObraSocialResponseDto })
  @ApiResponse({ status: 400, description: 'Descuento fuera de 0–100 o DTO inválido' })
  @ApiResponse({ status: 409, description: 'El nombre ya existe' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() input: UpdateObraSocialDto,
  ): Promise<ObraSocialResponseDto> {
    return this.service.update(id, input);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Elimina una obra social sin ventas asociadas' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 204, description: 'Obra social eliminada' })
  @ApiResponse({ status: 409, description: 'La obra social tiene ventas asociadas' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.service.remove(id);
  }
}
