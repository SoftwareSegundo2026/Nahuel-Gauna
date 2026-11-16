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
import { ArtistEntity } from './entities/artist.entity.js';
import { ArtistsService } from './artists.service.js';
import { CreateArtistDto } from './dto/create-artist.dto.js';

@ApiTags('artists')
@Controller('artists')
export class ArtistsController {
  constructor(private readonly artistsService: ArtistsService) {}

  @Get()
  @ApiBadRequestResponse({ description: 'Los parámetros de paginación son inválidos.' })
  @ApiOkResponse({ type: ArtistEntity, isArray: true })
  findAll(@Query() query: PaginationQueryDto): ArtistEntity[] {
    return this.artistsService.findAll(query);
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse({ description: 'El identificador no es un entero positivo.' })
  @ApiNotFoundResponse({ description: 'No existe el artista solicitado.' })
  @ApiOkResponse({ type: ArtistEntity })
  findOne(@Param('id', ParseIntPipe) id: number): ArtistEntity {
    return this.artistsService.findOne(id);
  }

  @Post()
  @UseGuards(WriteKeyGuard)
  @ApiBearerAuth('write-key')
  @ApiBadRequestResponse({ description: 'El cuerpo no cumple el contrato del artista.' })
  @ApiUnauthorizedResponse({ description: 'Falta una clave de escritura válida.' })
  @ApiCreatedResponse({ type: ArtistEntity })
  create(@Body() input: CreateArtistDto): ArtistEntity {
    return this.artistsService.create(input);
  }
}
