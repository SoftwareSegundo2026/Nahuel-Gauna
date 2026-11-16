import { ConflictException, Injectable } from '@nestjs/common';
import { ensurePositiveId, requireResource, throwIfForeignKeyConflict } from '../common/catalog/catalog-errors.js';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';
import { GenreEntity } from './entities/genre.entity.js';
import { GenresRepository } from './genres.repository.js';

@Injectable()
export class GenresService {
  constructor(private readonly genresRepository: GenresRepository) {}

  findAll(query: PaginationQueryDto): GenreEntity[] {
    return this.genresRepository.findAll(query.skip, query.limit);
  }

  findOne(id: number): GenreEntity {
    ensurePositiveId(id);
    return requireResource(this.genresRepository.findById(id), 'Género');
  }

  create(input: CreateGenreDto): GenreEntity {
    return this.genresRepository.create(input);
  }

  update(id: number, input: UpdateGenreDto): GenreEntity {
    ensurePositiveId(id);
    this.findOne(id);
    return requireResource(this.genresRepository.update(id, input), 'Género');
  }

  remove(id: number): void {
    ensurePositiveId(id);
    this.findOne(id);
    if (this.genresRepository.hasTracks(id)) {
      throw new ConflictException('No se puede eliminar un género que tiene pistas.');
    }
    try {
      this.genresRepository.deleteById(id);
    } catch (error) {
      throwIfForeignKeyConflict(error);
    }
  }
}
