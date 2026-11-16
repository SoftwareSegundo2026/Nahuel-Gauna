import { Injectable } from '@nestjs/common';
import { CreateArtistDto } from './dto/create-artist.dto.js';
import { UpdateArtistDto } from './dto/update-artist.dto.js';
import { ArtistEntity } from './entities/artist.entity.js';
import { DatabaseService } from '../common/database/database.service.js';
import { SqliteRepository } from '../common/database/sqlite.repository.js';

@Injectable()
export class ArtistsRepository extends SqliteRepository<ArtistEntity> {
  constructor(database: DatabaseService) {
    super(database, 'Artist', 'ArtistId', 'ArtistId AS id, Name AS name');
  }

  create(input: CreateArtistDto): ArtistEntity {
    const result = this.database.connection
      .prepare<[string | null]>('INSERT INTO Artist (Name) VALUES (?)')
      .run(input.name ?? null);
    return this.requireCreated(Number(result.lastInsertRowid));
  }

  update(id: number, input: UpdateArtistDto): ArtistEntity | undefined {
    if (input.name !== undefined) {
      this.database.connection.prepare<[string | null, number]>(
        'UPDATE Artist SET Name = ? WHERE ArtistId = ?',
      ).run(input.name, id);
    }
    return this.findById(id);
  }

  hasAlbums(id: number): boolean {
    return this.hasReference('Album', 'ArtistId', id);
  }

  private requireCreated(id: number): ArtistEntity {
    const artist = this.findById(id);
    if (!artist) {
      throw new Error('No se pudo leer el artista recién creado.');
    }
    return artist;
  }
}
