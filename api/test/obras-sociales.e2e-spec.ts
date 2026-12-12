import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as Jest from '@jest/globals';
import request from 'supertest';
import { ObrasSocialesController } from '../src/domain/obras-sociales/obras-sociales.controller';
import { ObrasSocialesService } from '../src/domain/obras-sociales/obras-sociales.service';

Jest.describe('Obras sociales routes (e2e)', () => {
  let app: INestApplication;
  const obrasSocialesService = {
    list: Jest.jest.fn().mockImplementation(() =>
      Promise.resolve([{ id: 2, nombre: 'Salud Integral', descuento: '15.00' }]),
    ),
  };

  Jest.beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ObrasSocialesController],
      providers: [{ provide: ObrasSocialesService, useValue: obrasSocialesService }],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  Jest.afterAll(async () => {
    await app.close();
  });

  Jest.it('lists public fields without requiring authentication', async () => {
    await request(app.getHttpServer())
      .get('/api/obras-sociales')
      .expect(200)
      .expect([{ id: 2, nombre: 'Salud Integral', descuento: '15.00' }]);
    Jest.expect(obrasSocialesService.list).toHaveBeenCalledTimes(1);
  });
});
