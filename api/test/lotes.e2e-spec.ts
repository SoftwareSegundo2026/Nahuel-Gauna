import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { LotesController } from '../src/domain/lotes/lotes.controller';
import { LotesService } from '../src/domain/lotes/lotes.service';

describe('Lotes routes (e2e)', () => {
  let app: INestApplication;
  const lotesService = {
    list: jest.fn().mockResolvedValue([
      {
        id: 4,
        medicamentoId: 2,
        codigo: 'LOT-4',
        cantidad: 15,
        fechaVencimiento: '2027-10-25',
      },
    ]),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [LotesController],
      providers: [{ provide: LotesService, useValue: lotesService }],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    lotesService.list.mockResolvedValue([
      {
        id: 4,
        medicamentoId: 2,
        codigo: 'LOT-4',
        cantidad: 15,
        fechaVencimiento: '2027-10-25',
      },
    ]);
  });

  it('lists lots with the medicamento and vencidos filters', async () => {
    await request(app.getHttpServer())
      .get('/api/lotes?medicamentoId=2&vencidos=false')
      .expect(200)
      .expect([
        {
          id: 4,
          medicamentoId: 2,
          codigo: 'LOT-4',
          cantidad: 15,
          fechaVencimiento: '2027-10-25',
        },
      ]);

    expect(lotesService.list).toHaveBeenCalledWith(
      expect.objectContaining({ medicamentoId: 2, vencidos: false }),
    );
  });

  it('rejects invalid vencidos query values', async () => {
    await request(app.getHttpServer()).get('/api/lotes?vencidos=maybe').expect(400);
    expect(lotesService.list).not.toHaveBeenCalled();
  });
});
