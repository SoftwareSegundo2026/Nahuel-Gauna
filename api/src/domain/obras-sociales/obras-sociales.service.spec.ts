import { Test } from '@nestjs/testing';
import { ObraSocial } from '../entities/obra-social.entity';
import { ObrasSocialesRepository } from './obras-sociales.repository';
import { ObrasSocialesService } from './obras-sociales.service';

describe('ObrasSocialesService', () => {
  let service: ObrasSocialesService;
  const repository = { list: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        ObrasSocialesService,
        { provide: ObrasSocialesRepository, useValue: repository },
      ],
    }).compile();
    service = moduleRef.get(ObrasSocialesService);
  });

  it('returns only public fields for each health fund', async () => {
    repository.list.mockResolvedValue([
      Object.assign(new ObraSocial(), {
        id: 2,
        nombre: 'Salud Integral',
        descuento: '15.00',
        ventas: [{ id: 10 }],
      }),
    ]);

    const result = await service.list();

    expect(result).toEqual([{ id: 2, nombre: 'Salud Integral', descuento: '15.00' }]);
    expect(result[0]).not.toHaveProperty('ventas');
  });

  it('returns an empty list when no health funds are configured', async () => {
    repository.list.mockResolvedValue([]);
    await expect(service.list()).resolves.toEqual([]);
  });
});
