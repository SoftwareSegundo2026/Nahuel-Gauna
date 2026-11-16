import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ArtistsRepository } from '../artists/artists.repository.js';
import { AlbumsRepository } from './albums.repository.js';
import { AlbumsService } from './albums.service.js';

describe('AlbumsService', () => {
  let service: AlbumsService;
  const album = { id: 8, title: 'Album', artistId: 3, artistName: 'Artist' };
  const albumsRepository = {
    findAll: vi.fn(() => [album]),
    findById: vi.fn<() => typeof album | undefined>(() => album),
    create: vi.fn(() => album),
    update: vi.fn(() => album),
    deleteById: vi.fn(() => true),
    hasTracks: vi.fn(() => false),
  };
  const artistsRepository = { exists: vi.fn(() => true) };

  beforeEach(async () => {
    vi.clearAllMocks();
    albumsRepository.findById.mockReturnValue(album);
    albumsRepository.hasTracks.mockReturnValue(false);
    artistsRepository.exists.mockReturnValue(true);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AlbumsService,
        { provide: AlbumsRepository, useValue: albumsRepository },
        { provide: ArtistsRepository, useValue: artistsRepository },
      ],
    }).compile();

    service = module.get<AlbumsService>(AlbumsService);
  });

  it('returns paginated repository results', () => {
    expect(service.findAll({ skip: 0, limit: 10 })).toEqual([album]);
    expect(albumsRepository.findAll).toHaveBeenCalledWith(0, 10);
  });

  it('rejects a missing artist without creating the album', () => {
    artistsRepository.exists.mockReturnValue(false);

    expect(() => service.create({ title: 'New', artistId: 99 })).toThrow(BadRequestException);
    expect(albumsRepository.create).not.toHaveBeenCalled();
  });

  it('rejects an album update when its artist does not exist', () => {
    artistsRepository.exists.mockReturnValue(false);

    expect(() => service.update(8, { artistId: 99 })).toThrow(BadRequestException);
    expect(albumsRepository.update).not.toHaveBeenCalled();
  });

  it('returns not found when the requested album is absent', () => {
    albumsRepository.findById.mockReturnValue(undefined);

    expect(() => service.findOne(999)).toThrow(NotFoundException);
  });

  it('blocks deletion while tracks reference the album', () => {
    albumsRepository.hasTracks.mockReturnValue(true);

    expect(() => service.remove(8)).toThrow(ConflictException);
    expect(albumsRepository.deleteById).not.toHaveBeenCalled();
  });
});
