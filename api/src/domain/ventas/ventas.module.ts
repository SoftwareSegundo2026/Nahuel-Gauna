import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { DetalleVenta } from '../entities/detalle-venta.entity';
import { Lote } from '../entities/lote.entity';
import { Medicamento } from '../entities/medicamento.entity';
import { ObraSocial } from '../entities/obra-social.entity';
import { Venta } from '../entities/venta.entity';
import { VentasController } from './ventas.controller';
import { VentasRepository } from './ventas.repository';
import { VentasService } from './ventas.service';

@Module({
  imports: [TypeOrmModule.forFeature([Venta, DetalleVenta, Lote, Medicamento, ObraSocial])],
  controllers: [VentasController],
  providers: [VentasRepository, VentasService, JwtAuthGuard, RolesGuard],
})
export class VentasModule {}
