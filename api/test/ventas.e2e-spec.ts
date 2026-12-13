import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as Jest from '@jest/globals';
import request from 'supertest';
import { JwtAuthGuard } from '../src/auth/jwt-auth.guard';
import { RolesGuard } from '../src/auth/roles.guard';
import { VentasController } from '../src/domain/ventas/ventas.controller';
import { VentasService } from '../src/domain/ventas/ventas.service';

Jest.describe('Ventas routes (e2e)', () => {
  let app: INestApplication;
  const response = {
    id: 21,
    fecha: '2026-12-12T00:00:00.000Z',
    subtotal: '25.00',
    descuentoAplicado: '0.00',
    total: '25.00',
    obraSocialId: null,
    detalles: [
      {
        loteId: 4,
        codigoLote: 'LOT-4',
        medicamentoId: 2,
        medicamentoNombre: 'Medicamento B',
        cantidad: 2,
        precioUnitario: '12.50',
      },
    ],
  };
  const ventasService = {
    create: Jest.jest.fn().mockImplementation(() => Promise.resolve(response)),
    getById: Jest.jest.fn().mockImplementation(() => Promise.resolve(response)),
  };

  Jest.beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [VentasController],
      providers: [{ provide: VentasService, useValue: ventasService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
  });

  Jest.afterAll(async () => {
    await app.close();
  });

  Jest.it('creates a sale using its DTO contract', async () => {
    await request(app.getHttpServer())
      .post('/api/ventas')
      .send({ items: [{ medicamentoId: 2, cantidad: 2, recetaPresentada: false }] })
      .expect(201)
      .expect(response);
    Jest.expect(ventasService.create).toHaveBeenCalledWith({
      items: [{ medicamentoId: 2, cantidad: 2, recetaPresentada: false }],
    });
  });

  Jest.it('rejects duplicate medicines, zero quantities, and unexpected properties', async () => {
    await request(app.getHttpServer())
      .post('/api/ventas')
      .send({
        items: [
          { medicamentoId: 2, cantidad: 0, recetaPresentada: false },
          { medicamentoId: 2, cantidad: 1, recetaPresentada: true },
        ],
        unexpected: true,
      })
      .expect(400);
    await request(app.getHttpServer()).post('/api/ventas').send({ items: [null] }).expect(400);
    Jest.expect(ventasService.create).toHaveBeenCalledTimes(1);
  });

  Jest.it('returns a sale by identifier', async () => {
    await request(app.getHttpServer()).get('/api/ventas/21').expect(200).expect(response);
    Jest.expect(ventasService.getById).toHaveBeenCalledWith(21);
  });
});
