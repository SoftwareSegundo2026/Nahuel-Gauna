import { Injectable } from '@nestjs/common';
import { ensurePositiveId, requireResource } from '../common/catalog/catalog-errors.js';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import { CreateArtistDto } from './dto/create-artist.dto.js';
import { ArtistEntity } from './entities/artist.entity.js';
import { ArtistsRepository } from './artists.repository.js';

@Injectable()
export class ArtistsService {
  constructor(private readonly artistsRepository: ArtistsRepository) {}

  findAll(query: PaginationQueryDto): ArtistEntity[] {
    return this.artistsRepository.findAll(query.skip, query.limit);
  }

  findOne(id: number): ArtistEntity {
    ensurePositiveId(id);
    return requireResource(this.artistsRepository.findById(id), 'Artista');
  }

  create(input: CreateArtistDto): ArtistEntity {
    return this.artistsRepository.create(input);
  }
}
