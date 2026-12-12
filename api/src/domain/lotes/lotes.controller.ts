import {
  Body,
  Controller,
  Get,
  Post,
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
import { CreateLoteDto } from './dto/create-lote.dto';
import { ListLotesQueryDto } from './dto/list-lotes-query.dto';
import { LoteResponseDto } from './dto/lote-response.dto';
import { LotesService } from './lotes.service';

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

  @Get()
  @ApiOperation({ summary: 'Lista lotes y filtra por medicamento o vencimiento' })
  list(@Query() query: ListLotesQueryDto): Promise<LoteResponseDto[]> {
    return this.service.list(query);
  }
}
