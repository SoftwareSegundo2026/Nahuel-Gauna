import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../common/database/database.service.js';
import { SqliteRepository } from '../common/database/sqlite.repository.js';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';
import { GenreEntity } from './entities/genre.entity.js';

@Injectable()
export class GenresRepository extends SqliteRepository<GenreEntity> {
  constructor(database: DatabaseService) {
    super(database, 'Genre', 'GenreId', 'GenreId AS id, Name AS name');
  }

  create(input: CreateGenreDto): GenreEntity {
    const result = this.database.connection
      .prepare<[string | null]>('INSERT INTO Genre (Name) VALUES (?)')
      .run(input.name ?? null);
    return this.requireCreated(Number(result.lastInsertRowid));
  }

  update(id: number, input: UpdateGenreDto): GenreEntity | undefined {
    if (input.name !== undefined) {
      this.database.connection.prepare<[string | null, number]>(
        'UPDATE Genre SET Name = ? WHERE GenreId = ?',
      ).run(input.name, id);
    }
    return this.findById(id);
  }

  hasTracks(id: number): boolean {
    return this.hasReference('Track', 'GenreId', id);
  }

  private requireCreated(id: number): GenreEntity {
    const genre = this.findById(id);
    if (!genre) {
      throw new Error('No se pudo leer el género recién creado.');
    }
    return genre;
  }
}
