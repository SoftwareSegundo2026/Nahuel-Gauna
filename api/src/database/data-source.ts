import 'dotenv/config';
import { DataSource } from 'typeorm';
import { DetalleVenta } from '../domain/entities/detalle-venta.entity';
import { Lote } from '../domain/entities/lote.entity';
import { Medicamento } from '../domain/entities/medicamento.entity';
import { ObraSocial } from '../domain/entities/obra-social.entity';
import { PrincipioActivo } from '../domain/entities/principio-activo.entity';
import { Usuario } from '../domain/entities/usuario.entity';
import { Venta } from '../domain/entities/venta.entity';
import { InitialSchema1765500000000 } from './migrations/1765500000000-InitialSchema';
import { DiscountRange1765700000000 } from './migrations/1765700000000-DiscountRange';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [Usuario, Medicamento, PrincipioActivo, Lote, ObraSocial, Venta, DetalleVenta],
  migrations: [InitialSchema1765500000000, DiscountRange1765700000000],
  synchronize: false,
});
