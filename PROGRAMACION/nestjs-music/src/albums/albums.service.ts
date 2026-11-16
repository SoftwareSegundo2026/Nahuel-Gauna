import { BadRequestException, Injectable } from '@nestjs/common';
import { ensurePositiveId, requireResource } from '../common/catalog/catalog-errors.js';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import { ArtistsRepository } from '../artists/artists.repository.js';
import { AlbumsRepository } from './albums.repository.js';
import { CreateAlbumDto } from './dto/create-album.dto.js';
import { AlbumEntity } from './entities/album.entity.js';

@Injectable()
export class AlbumsService {
  constructor(
    private readonly albumsRepository: AlbumsRepository,
    private readonly artistsRepository: ArtistsRepository,
  ) {}

  findAll(query: PaginationQueryDto): AlbumEntity[] {
    return this.albumsRepository.findAll(query.skip, query.limit);
  }

  findOne(id: number): AlbumEntity {
    ensurePositiveId(id);
    return requireResource(this.albumsRepository.findById(id), 'Álbum');
  }

  create(input: CreateAlbumDto): AlbumEntity {
    this.ensureArtistExists(input.artistId);
    return this.albumsRepository.create(input);
  }

  private ensureArtistExists(artistId: number): void {
    if (!this.artistsRepository.exists(artistId)) {
      throw new BadRequestException('El artista indicado no existe.');
    }
  }
}
