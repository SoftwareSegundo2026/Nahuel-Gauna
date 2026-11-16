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
import { AlbumsService } from './albums.service.js';
import { CreateAlbumDto } from './dto/create-album.dto.js';
import { UpdateAlbumDto } from './dto/update-album.dto.js';
import { AlbumEntity } from './entities/album.entity.js';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import { WriteKeyGuard } from '../common/auth/write-key.guard.js';

@ApiTags('albums')
@Controller('albums')
export class AlbumsController {
  constructor(private readonly albumsService: AlbumsService) {}

  @Post()
  @UseGuards(WriteKeyGuard)
  @ApiBearerAuth('write-key')
  @ApiBadRequestResponse({ description: 'El cuerpo es inválido o el artista no existe.' })
  @ApiUnauthorizedResponse({ description: 'Falta una clave de escritura válida.' })
  @ApiCreatedResponse({ type: AlbumEntity })
  create(@Body() input: CreateAlbumDto): AlbumEntity {
    return this.albumsService.create(input);
  }

  @Get()
  @ApiBadRequestResponse({ description: 'Los parámetros de paginación son inválidos.' })
  @ApiOkResponse({ type: AlbumEntity, isArray: true })
  findAll(@Query() query: PaginationQueryDto): AlbumEntity[] {
    return this.albumsService.findAll(query);
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse({ description: 'El identificador no es un entero positivo.' })
  @ApiNotFoundResponse({ description: 'No existe el álbum solicitado.' })
  @ApiOkResponse({ type: AlbumEntity })
  findOne(@Param('id', ParseIntPipe) id: number): AlbumEntity {
    return this.albumsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(WriteKeyGuard)
  @ApiBearerAuth('write-key')
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse({ description: 'El cuerpo es inválido o el artista no existe.' })
  @ApiNotFoundResponse({ description: 'No existe el álbum solicitado.' })
  @ApiUnauthorizedResponse({ description: 'Falta una clave de escritura válida.' })
  @ApiOkResponse({ type: AlbumEntity })
  update(@Param('id', ParseIntPipe) id: number, @Body() input: UpdateAlbumDto): AlbumEntity {
    return this.albumsService.update(id, input);
  }

  @Delete(':id')
  @UseGuards(WriteKeyGuard)
  @ApiBearerAuth('write-key')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiParam({ name: 'id', type: Number })
  @ApiBadRequestResponse({ description: 'El identificador no es un entero positivo.' })
  @ApiNotFoundResponse({ description: 'No existe el álbum solicitado.' })
  @ApiConflictResponse({ description: 'El álbum todavía tiene pistas asociadas.' })
  @ApiUnauthorizedResponse({ description: 'Falta una clave de escritura válida.' })
  @ApiNoContentResponse()
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.albumsService.remove(id);
  }
}
