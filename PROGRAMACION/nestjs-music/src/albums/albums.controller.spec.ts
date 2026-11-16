import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WriteKeyGuard } from '../common/auth/write-key.guard.js';
import { AlbumsController } from './albums.controller.js';
import { AlbumsService } from './albums.service.js';

describe('AlbumsController', () => {
  let controller: AlbumsController;
  const albumsService = {
    findAll: vi.fn(() => []),
    findOne: vi.fn(() => ({ id: 1, title: 'Album', artistId: 2, artistName: 'Artist' })),
    create: vi.fn(() => ({ id: 1, title: 'Album', artistId: 2, artistName: 'Artist' })),
    update: vi.fn(() => ({ id: 1, title: 'Album', artistId: 2, artistName: 'Artist' })),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AlbumsController],
      providers: [
        { provide: AlbumsService, useValue: albumsService },
        { provide: ConfigService, useValue: { get: () => 'test-write-key' } },
        { provide: WriteKeyGuard, useValue: { canActivate: () => true } },
      ],
    }).compile();

    controller = module.get<AlbumsController>(AlbumsController);
  });

  it('delegates list pagination to the service', () => {
    expect(controller.findAll({ skip: 2, limit: 5 })).toEqual([]);
    expect(albumsService.findAll).toHaveBeenCalledWith({ skip: 2, limit: 5 });
  });

  it('delegates id lookups', () => {
    expect(controller.findOne(4)).toMatchObject({ id: 1 });
    expect(albumsService.findOne).toHaveBeenCalledWith(4);
  });

  it('delegates creation and partial updates', () => {
    controller.create({ title: 'Album', artistId: 2 });
    controller.update(1, { title: 'Changed' });

    expect(albumsService.create).toHaveBeenCalledWith({ title: 'Album', artistId: 2 });
    expect(albumsService.update).toHaveBeenCalledWith(1, { title: 'Changed' });
  });

  it('delegates deletion', () => {
    controller.remove(1);
    expect(albumsService.remove).toHaveBeenCalledWith(1);
  });
});
