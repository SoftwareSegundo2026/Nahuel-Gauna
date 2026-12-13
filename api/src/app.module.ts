import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DetalleVenta } from './domain/entities/detalle-venta.entity';
import { Lote } from './domain/entities/lote.entity';
import { Medicamento } from './domain/entities/medicamento.entity';
import { ObraSocial } from './domain/entities/obra-social.entity';
import { PrincipioActivo } from './domain/entities/principio-activo.entity';
import { Usuario } from './domain/entities/usuario.entity';
import { Venta } from './domain/entities/venta.entity';
import { MedicamentosModule } from './domain/medicamentos/medicamentos.module';
import { LotesModule } from './domain/lotes/lotes.module';
import { ObrasSocialesModule } from './domain/obras-sociales/obras-sociales.module';
import { VentasModule } from './domain/ventas/ventas.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    MedicamentosModule,
    LotesModule,
    ObrasSocialesModule,
    VentasModule,
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.getOrThrow<string>('DATABASE_URL'),
        entities: [
          Usuario,
          Medicamento,
          PrincipioActivo,
          Lote,
          ObraSocial,
          Venta,
          DetalleVenta,
        ],
        synchronize: false,
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
