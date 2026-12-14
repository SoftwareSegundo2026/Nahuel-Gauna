import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { ObraSocial } from '../entities/obra-social.entity';
import { ObrasSocialesController } from './obras-sociales.controller';
import { ObrasSocialesRepository } from './obras-sociales.repository';
import { ObrasSocialesService } from './obras-sociales.service';

@Module({
  imports: [TypeOrmModule.forFeature([ObraSocial])],
  controllers: [ObrasSocialesController],
  providers: [ObrasSocialesRepository, ObrasSocialesService, JwtAuthGuard, RolesGuard],
})
export class ObrasSocialesModule {}
