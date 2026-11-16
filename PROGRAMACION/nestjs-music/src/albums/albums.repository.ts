import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../common/database/database.service.js';
import { SqliteRepository } from '../common/database/sqlite.repository.js';
import { CreateAlbumDto } from './dto/create-album.dto.js';
import { UpdateAlbumDto } from './dto/update-album.dto.js';
import { AlbumEntity } from './entities/album.entity.js';

@Injectable()
export class AlbumsRepository extends SqliteRepository<AlbumEntity> {
  private readonly selectWithArtist = `
    Album.AlbumId AS id,
    Album.Title AS title,
    Album.ArtistId AS artistId,
    Artist.Name AS artistName
  FROM Album
  INNER JOIN Artist ON Artist.ArtistId = Album.ArtistId`;

  constructor(database: DatabaseService) {
    super(database, 'Album', 'AlbumId', 'AlbumId AS id, Title AS title, ArtistId AS artistId');
  }

  override findAll(skip: number, limit: number): AlbumEntity[] {
    return this.database.connection.prepare<[number, number], AlbumEntity>(
      `SELECT ${this.selectWithArtist} ORDER BY Album.AlbumId LIMIT ? OFFSET ?`,
    ).all(limit, skip);
  }

  override findById(id: number): AlbumEntity | undefined {
    return this.database.connection.prepare<[number], AlbumEntity>(
      `SELECT ${this.selectWithArtist} WHERE Album.AlbumId = ?`,
    ).get(id);
  }

  create(input: CreateAlbumDto): AlbumEntity {
    const result = this.database.connection
      .prepare<[string, number]>('INSERT INTO Album (Title, ArtistId) VALUES (?, ?)')
      .run(input.title, input.artistId);
    return this.requireCreated(Number(result.lastInsertRowid));
  }

  update(id: number, input: UpdateAlbumDto): AlbumEntity | undefined {
    if (input.title !== undefined || input.artistId !== undefined) {
      const current = this.findById(id);
      if (!current) {
        return undefined;
      }
      this.database.connection.prepare<[string, number, number]>(
        'UPDATE Album SET Title = ?, ArtistId = ? WHERE AlbumId = ?',
      ).run(input.title ?? current.title, input.artistId ?? current.artistId, id);
    }
    return this.findById(id);
  }

  hasTracks(id: number): boolean {
    return this.hasReference('Track', 'AlbumId', id);
  }

  private requireCreated(id: number): AlbumEntity {
    const album = this.findById(id);
    if (!album) {
      throw new Error('No se pudo leer el álbum recién creado.');
    }
    return album;
  }
}
