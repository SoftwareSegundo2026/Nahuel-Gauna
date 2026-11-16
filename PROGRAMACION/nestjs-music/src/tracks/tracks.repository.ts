import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../common/database/database.service.js';
import { SqliteRepository } from '../common/database/sqlite.repository.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';
import { TrackEntity } from './entities/track.entity.js';

type TrackWriteParameters = [
  string,
  number | null,
  number,
  number | null,
  string | null,
  number,
  number | null,
  number,
];

@Injectable()
export class TracksRepository extends SqliteRepository<TrackEntity> {
  private readonly selectWithRelations = `
    Track.TrackId AS id,
    Track.Name AS name,
    Track.AlbumId AS albumId,
    Track.MediaTypeId AS mediaTypeId,
    Track.GenreId AS genreId,
    Track.Composer AS composer,
    Track.Milliseconds AS milliseconds,
    Track.Bytes AS bytes,
    Track.UnitPrice AS unitPrice,
    Album.Title AS albumTitle,
    Genre.Name AS genreName,
    MediaType.Name AS mediaTypeName
  FROM Track
  LEFT JOIN Album ON Album.AlbumId = Track.AlbumId
  LEFT JOIN Genre ON Genre.GenreId = Track.GenreId
  LEFT JOIN MediaType ON MediaType.MediaTypeId = Track.MediaTypeId`;

  constructor(database: DatabaseService) {
    super(database, 'Track', 'TrackId', 'TrackId AS id, Name AS name');
  }

  override findAll(skip: number, limit: number): TrackEntity[] {
    return this.database.connection.prepare<[number, number], TrackEntity>(
      `SELECT ${this.selectWithRelations} ORDER BY Track.TrackId LIMIT ? OFFSET ?`,
    ).all(limit, skip);
  }

  override findById(id: number): TrackEntity | undefined {
    return this.database.connection.prepare<[number], TrackEntity>(
      `SELECT ${this.selectWithRelations} WHERE Track.TrackId = ?`,
    ).get(id);
  }

  mediaTypeExists(id: number): boolean {
    return this.hasReference('MediaType', 'MediaTypeId', id);
  }

  create(input: CreateTrackDto): TrackEntity {
    const result = this.database.connection.prepare<TrackWriteParameters>(`
      INSERT INTO Track (Name, AlbumId, MediaTypeId, GenreId, Composer, Milliseconds, Bytes, UnitPrice)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      input.name,
      input.albumId ?? null,
      input.mediaTypeId,
      input.genreId ?? null,
      input.composer ?? null,
      input.milliseconds,
      input.bytes ?? null,
      input.unitPrice,
    );
    return this.requireCreated(Number(result.lastInsertRowid));
  }

  update(id: number, input: UpdateTrackDto): TrackEntity | undefined {
    const current = this.findById(id);
    if (!current) {
      return undefined;
    }

    const values: TrackWriteParameters = [
      input.name ?? current.name,
      input.albumId === undefined ? current.albumId : input.albumId,
      input.mediaTypeId ?? current.mediaTypeId,
      input.genreId === undefined ? current.genreId : input.genreId,
      input.composer === undefined ? current.composer : input.composer,
      input.milliseconds ?? current.milliseconds,
      input.bytes === undefined ? current.bytes : input.bytes,
      input.unitPrice ?? current.unitPrice,
    ];
    this.database.connection.prepare<[
      ...TrackWriteParameters,
      number,
    ]>(`
      UPDATE Track
      SET Name = ?, AlbumId = ?, MediaTypeId = ?, GenreId = ?, Composer = ?, Milliseconds = ?, Bytes = ?, UnitPrice = ?
      WHERE TrackId = ?
    `).run(...values, id);
    return this.findById(id);
  }

  private requireCreated(id: number): TrackEntity {
    const track = this.findById(id);
    if (!track) {
      throw new Error('No se pudo leer la pista recién creada.');
    }
    return track;
  }
}
