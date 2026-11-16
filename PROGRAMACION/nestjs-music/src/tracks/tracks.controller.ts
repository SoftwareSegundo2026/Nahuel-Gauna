import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import { WriteKeyGuard } from '../common/auth/write-key.guard.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';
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

  @Patch(':id')
  @UseGuards(WriteKeyGuard)
  @ApiBearerAuth('write-key')
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse({ description: 'El cuerpo es inválido o una relación no existe.' })
  @ApiNotFoundResponse({ description: 'No existe la pista solicitada.' })
  @ApiUnauthorizedResponse({ description: 'Falta una clave de escritura válida.' })
  @ApiOkResponse({ type: TrackEntity })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() input: UpdateTrackDto,
  ): TrackEntity {
    return this.tracksService.update(id, input);
  }

  @Delete(':id')
  @UseGuards(WriteKeyGuard)
  @ApiBearerAuth('write-key')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse({ description: 'El identificador no es un entero positivo.' })
  @ApiNotFoundResponse({ description: 'No existe la pista solicitada.' })
  @ApiConflictResponse({ description: 'La pista todavía tiene referencias asociadas.' })
  @ApiUnauthorizedResponse({ description: 'Falta una clave de escritura válida.' })
  @ApiNoContentResponse()
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.tracksService.remove(id);
  }
}
