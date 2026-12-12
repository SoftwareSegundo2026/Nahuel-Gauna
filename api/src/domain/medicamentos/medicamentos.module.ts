import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { Lote } from '../entities/lote.entity';
import { Medicamento } from '../entities/medicamento.entity';
import { PrincipioActivo } from '../entities/principio-activo.entity';
import { MedicamentosController } from './medicamentos.controller';
import { MedicamentosRepository } from './medicamentos.repository';
import { MedicamentosService } from './medicamentos.service';

@Module({
  imports: [TypeOrmModule.forFeature([Medicamento, PrincipioActivo, Lote])],
  controllers: [MedicamentosController],
  providers: [MedicamentosRepository, MedicamentosService, JwtAuthGuard, RolesGuard],
})
export class MedicamentosModule {}
