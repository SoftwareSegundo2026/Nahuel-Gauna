import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ObraSocial } from '../entities/obra-social.entity';
import { ObrasSocialesRepository } from './obras-sociales.repository';
import { ObrasSocialesService } from './obras-sociales.service';

describe('ObrasSocialesService', () => {
  let service: ObrasSocialesService;
  const repository = {
    list: jest.fn(),
    findById: jest.fn(),
    findByName: jest.fn(),
    create: jest.fn((input: Partial<ObraSocial>) => Object.assign(new ObraSocial(), input)),
    save: jest.fn(),
    updateIfUnreferenced: jest.fn(),
    hasSales: jest.fn(),
    delete: jest.fn(),
  };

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

  it('creates and updates a health fund with a normalized discount', async () => {
    repository.findByName.mockResolvedValue(null);
    repository.save.mockImplementation(async (fund: ObraSocial) => Object.assign(fund, { id: 4 }));

    const created = await service.create({ nombre: '  Nueva Cobertura ', descuento: 12.5 });
    expect(created).toEqual({ id: 4, nombre: 'Nueva Cobertura', descuento: '12.50' });

    const existing = Object.assign(new ObraSocial(), { id: 4, nombre: 'Nueva Cobertura', descuento: '12.50' });
    repository.findById.mockResolvedValue(existing);
    repository.findByName.mockResolvedValue(existing);
    repository.updateIfUnreferenced.mockResolvedValue('saved');
    const updated = await service.update(4, { descuento: 100 });
    expect(updated).toEqual({ id: 4, nombre: 'Nueva Cobertura', descuento: '100.00' });
  });

  it('rejects duplicate names and protects health funds referenced by sales', async () => {
    const existing = Object.assign(new ObraSocial(), { id: 4, nombre: 'Cobertura', descuento: '10.00' });
    repository.findByName.mockResolvedValue(existing);
    await expect(service.create({ nombre: 'Cobertura', descuento: 10 })).rejects.toBeInstanceOf(ConflictException);

    repository.findById.mockResolvedValue(existing);
    repository.delete.mockResolvedValue('referenced');
    await expect(service.remove(4)).rejects.toBeInstanceOf(ConflictException);
    expect(repository.delete).toHaveBeenCalledWith(4);
  });

  it('returns 404 when updating a missing health fund', async () => {
    repository.findById.mockResolvedValue(null);
    await expect(service.update(999, { descuento: 5 })).rejects.toBeInstanceOf(NotFoundException);
  });
});
