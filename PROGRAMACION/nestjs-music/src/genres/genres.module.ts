import { Module } from '@nestjs/common';
import { GenresController } from './genres.controller.js';
import { GenresRepository } from './genres.repository.js';
import { GenresService } from './genres.service.js';

@Module({
  controllers: [GenresController],
  providers: [GenresRepository, GenresService],
  exports: [GenresRepository],
})
export class GenresModule {}
