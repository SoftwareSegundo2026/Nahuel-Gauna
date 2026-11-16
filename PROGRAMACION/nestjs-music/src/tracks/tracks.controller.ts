import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import { WriteKeyGuard } from '../common/auth/write-key.guard.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { TrackEntity } from './entities/track.entity.js';
import { TracksService } from './tracks.service.js';

@ApiTags('tracks')
@Controller('tracks')
export class TracksController {
  constructor(private readonly tracksService: TracksService) {}

  @Get()
  @ApiBadRequestResponse({ description: 'Los parámetros de paginación son inválidos.' })
  @ApiOkResponse({ type: TrackEntity, isArray: true })
  findAll(@Query() query: PaginationQueryDto): TrackEntity[] {
    return this.tracksService.findAll(query);
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse({ description: 'El identificador no es un entero positivo.' })
  @ApiNotFoundResponse({ description: 'No existe la pista solicitada.' })
  @ApiOkResponse({ type: TrackEntity })
  findOne(@Param('id', ParseIntPipe) id: number): TrackEntity {
    return this.tracksService.findOne(id);
  }

  @Post()
  @UseGuards(WriteKeyGuard)
  @ApiBearerAuth('write-key')
  @ApiBadRequestResponse({ description: 'El cuerpo es inválido o una relación no existe.' })
  @ApiUnauthorizedResponse({ description: 'Falta una clave de escritura válida.' })
  @ApiCreatedResponse({ type: TrackEntity })
  create(@Body() input: CreateTrackDto): TrackEntity {
    return this.tracksService.create(input);
  }

}
