import { BadRequestException, Injectable } from '@nestjs/common';
import { ensurePositiveId, requireResource, throwIfForeignKeyConflict } from '../common/catalog/catalog-errors.js';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import { AlbumsRepository } from '../albums/albums.repository.js';
import { GenresRepository } from '../genres/genres.repository.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { TrackEntity } from './entities/track.entity.js';
import { TracksRepository } from './tracks.repository.js';

@Injectable()
export class TracksService {
  constructor(
    private readonly tracksRepository: TracksRepository,
    private readonly albumsRepository: AlbumsRepository,
    private readonly genresRepository: GenresRepository,
  ) {}

  findAll(query: PaginationQueryDto): TrackEntity[] {
    return this.tracksRepository.findAll(query.skip, query.limit);
  }

  findOne(id: number): TrackEntity {
    ensurePositiveId(id);
    return requireResource(this.tracksRepository.findById(id), 'Pista');
  }

  create(input: CreateTrackDto): TrackEntity {
    this.ensureRelations(input.albumId, input.genreId, input.mediaTypeId);
    return this.tracksRepository.create(input);
  }

  private ensureRelations(
    albumId: number | null | undefined,
    genreId: number | null | undefined,
    mediaTypeId: number | undefined,
  ): void {
    if (albumId != null && !this.albumsRepository.exists(albumId)) {
      throw new BadRequestException('El álbum indicado no existe.');
    }
    if (genreId != null && !this.genresRepository.exists(genreId)) {
      throw new BadRequestException('El género indicado no existe.');
    }
    if (mediaTypeId !== undefined && !this.tracksRepository.mediaTypeExists(mediaTypeId)) {
      throw new BadRequestException('El tipo de medio indicado no existe.');
    }
  }
}
