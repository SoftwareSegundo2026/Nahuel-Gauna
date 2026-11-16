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
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';
import { GenreEntity } from './entities/genre.entity.js';
import { GenresService } from './genres.service.js';

@ApiTags('genres')
@Controller('genres')
export class GenresController {
  constructor(private readonly genresService: GenresService) {}

  @Get()
  @ApiBadRequestResponse({ description: 'Los parámetros de paginación son inválidos.' })
  @ApiOkResponse({ type: GenreEntity, isArray: true })
  findAll(@Query() query: PaginationQueryDto): GenreEntity[] {
    return this.genresService.findAll(query);
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse({ description: 'El identificador no es un entero positivo.' })
  @ApiNotFoundResponse({ description: 'No existe el género solicitado.' })
  @ApiOkResponse({ type: GenreEntity })
  findOne(@Param('id', ParseIntPipe) id: number): GenreEntity {
    return this.genresService.findOne(id);
  }

  @Post()
  @UseGuards(WriteKeyGuard)
  @ApiBearerAuth('write-key')
  @ApiBadRequestResponse({ description: 'El cuerpo no cumple el contrato del género.' })
  @ApiUnauthorizedResponse({ description: 'Falta una clave de escritura válida.' })
  @ApiCreatedResponse({ type: GenreEntity })
  create(@Body() input: CreateGenreDto): GenreEntity {
    return this.genresService.create(input);
  }

  @Patch(':id')
  @UseGuards(WriteKeyGuard)
  @ApiBearerAuth('write-key')
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse({ description: 'El cuerpo o identificador es inválido.' })
  @ApiNotFoundResponse({ description: 'No existe el género solicitado.' })
  @ApiUnauthorizedResponse({ description: 'Falta una clave de escritura válida.' })
  @ApiOkResponse({ type: GenreEntity })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() input: UpdateGenreDto,
  ): GenreEntity {
    return this.genresService.update(id, input);
  }

  @Delete(':id')
  @UseGuards(WriteKeyGuard)
  @ApiBearerAuth('write-key')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse({ description: 'El identificador no es un entero positivo.' })
  @ApiNotFoundResponse({ description: 'No existe el género solicitado.' })
  @ApiConflictResponse({ description: 'El género todavía tiene pistas asociadas.' })
  @ApiUnauthorizedResponse({ description: 'Falta una clave de escritura válida.' })
  @ApiNoContentResponse()
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.genresService.remove(id);
  }
}
