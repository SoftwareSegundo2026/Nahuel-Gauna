import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { MedicamentosController } from '../src/domain/medicamentos/medicamentos.controller';
import { MedicamentosService } from '../src/domain/medicamentos/medicamentos.service';

describe('Medicamentos routes (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const medicamentosService = {
      list: jest.fn().mockResolvedValue({ items: [], total: 0, page: 1, limit: 10 }),
    };
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [MedicamentosController],
      providers: [{ provide: MedicamentosService, useValue: medicamentosService }],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('lists medicines with pagination metadata', async () => {
    await request(app.getHttpServer())
      .get('/api/medicamentos?page=1&limit=10')
      .expect(200)
      .expect({ items: [], total: 0, page: 1, limit: 10 });
  });
});
