import { Module } from '@nestjs/common';
import { AlbumsModule } from '../albums/albums.module.js';
import { GenresModule } from '../genres/genres.module.js';
import { TracksController } from './tracks.controller.js';
import { TracksRepository } from './tracks.repository.js';
import { TracksService } from './tracks.service.js';

@Module({
  imports: [AlbumsModule, GenresModule],
  controllers: [TracksController],
  providers: [TracksRepository, TracksService],
})
export class TracksModule {}
