import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ObraSocial } from '../entities/obra-social.entity';
import { ObrasSocialesController } from './obras-sociales.controller';
import { ObrasSocialesRepository } from './obras-sociales.repository';
import { ObrasSocialesService } from './obras-sociales.service';

@Module({
  imports: [TypeOrmModule.forFeature([ObraSocial])],
  controllers: [ObrasSocialesController],
  providers: [ObrasSocialesRepository, ObrasSocialesService],
})
export class ObrasSocialesModule {}
