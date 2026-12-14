import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Lote } from '../entities/lote.entity';
import { Medicamento } from '../entities/medicamento.entity';
import { CreateLoteDto } from './dto/create-lote.dto';
import { ListLotesQueryDto } from './dto/list-lotes-query.dto';
import { LotesRepository } from './lotes.repository';
import { LotesService } from './lotes.service';

describe('LotesService', () => {
  let service: LotesService;
  const repository = {
    findMedicine: jest.fn(),
    findByCode: jest.fn(),
    findById: jest.fn(),
    hasSales: jest.fn(),
    create: jest.fn((input: Partial<Lote>) => Object.assign(new Lote(), input)),
    save: jest.fn(),
    saveIfUnreferenced: jest.fn(),
    deleteIfUnreferenced: jest.fn(),
    delete: jest.fn(),
    list: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [LotesService, { provide: LotesRepository, useValue: repository }],
    }).compile();
    service = moduleRef.get(LotesService);
  });

  it('creates a lot for an existing medicine and omits internal cost', async () => {
    const medicine = Object.assign(new Medicamento(), { id: 4, nombre: 'Paracetamol' });
    repository.findMedicine.mockResolvedValue(medicine);
    repository.findByCode.mockResolvedValue(null);
    repository.save.mockImplementation(async (lote: Lote) => Object.assign(lote, { id: 9 }));

    const input = Object.assign(new CreateLoteDto(), {
      medicamentoId: 4,
      codigo: '  LOTE-09  ',
      cantidad: 20,
      fechaVencimiento: '2027-10-25',
      costo: 425.5,
    });
    const result = await service.create(input);

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        codigo: 'LOTE-09',
        costo: '425.50',
        medicamento: medicine,
      }),
    );
    expect(result).toEqual({
      id: 9,
      medicamentoId: 4,
      codigo: 'LOTE-09',
      cantidad: 20,
      fechaVencimiento: '2027-10-25',
    });
    expect(result).not.toHaveProperty('costo');
  });

  it('returns 404 if the referenced medicine does not exist', async () => {
    repository.findMedicine.mockResolvedValue(null);
    await expect(
      service.create(
        Object.assign(new CreateLoteDto(), {
          medicamentoId: 999,
          codigo: 'LOTE-404',
          cantidad: 2,
          fechaVencimiento: '2027-10-25',
          costo: 100,
        }),
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('returns 409 when a lot code is already registered', async () => {
    repository.findMedicine.mockResolvedValue(Object.assign(new Medicamento(), { id: 4 }));
    repository.findByCode.mockResolvedValue(Object.assign(new Lote(), { id: 2 }));

    await expect(
      service.create(
        Object.assign(new CreateLoteDto(), {
          medicamentoId: 4,
          codigo: 'DUPLICATE',
          cantidad: 2,
          fechaVencimiento: '2027-10-25',
          costo: 100,
        }),
      ),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('lists lots using the UTC calendar date and omits internal costs', async () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-12T10:00:00.000Z'));
    const medicine = Object.assign(new Medicamento(), { id: 4 });
    repository.findMedicine.mockResolvedValue(medicine);
    repository.list.mockResolvedValue([
      Object.assign(new Lote(), {
        id: 9,
        codigo: 'LOT-1',
        cantidad: 7,
        fechaVencimiento: '2027-10-25',
        costo: '400.00',
        medicamento: medicine,
      }),
    ]);
    const query = Object.assign(new ListLotesQueryDto(), { medicamentoId: 4, vencidos: false });

    const result = await service.list(query);

    expect(repository.list).toHaveBeenCalledWith(query, '2026-12-12');
    expect(result[0]).toEqual({
      id: 9,
      medicamentoId: 4,
      codigo: 'LOT-1',
      cantidad: 7,
      fechaVencimiento: '2027-10-25',
    });
    expect(result[0]).not.toHaveProperty('costo');
    jest.useRealTimers();
  });

  it('returns 404 when filtering by an unknown medicine', async () => {
    repository.findMedicine.mockResolvedValue(null);
    const query = Object.assign(new ListLotesQueryDto(), { medicamentoId: 101 });
    await expect(service.list(query)).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.list).not.toHaveBeenCalled();
  });

  it('updates an unreferenced lot and keeps cost private', async () => {
    const medicine = Object.assign(new Medicamento(), { id: 4 });
    const lote = Object.assign(new Lote(), {
      id: 9,
      codigo: 'OLD-CODE',
      cantidad: 10,
      fechaVencimiento: '2027-10-25',
      costo: '5.00',
      medicamento: medicine,
    });
    repository.findById.mockResolvedValue(lote);
    repository.findMedicine.mockResolvedValue(medicine);
    repository.findByCode.mockResolvedValue(null);
    repository.saveIfUnreferenced.mockResolvedValue('saved');

    const result = await service.update(9, { cantidad: 12, costo: 6.5 });

    expect(result).toMatchObject({ cantidad: 12 });
    expect(result).not.toHaveProperty('costo');
    expect(lote.costo).toBe('6.50');
  });

  it('rejects modifying or deleting a lot referenced by sale history', async () => {
    const lote = Object.assign(new Lote(), {
      id: 9,
      codigo: 'SOLD',
      medicamento: Object.assign(new Medicamento(), { id: 4 }),
    });
    repository.findById.mockResolvedValue(lote);
    repository.saveIfUnreferenced.mockResolvedValue('referenced');
    repository.deleteIfUnreferenced.mockResolvedValue('referenced');

    await expect(service.update(9, { cantidad: 1 })).rejects.toBeInstanceOf(ConflictException);
    await expect(service.remove(9)).rejects.toBeInstanceOf(ConflictException);
    expect(repository.saveIfUnreferenced).toHaveBeenCalledTimes(1);
    expect(repository.deleteIfUnreferenced).toHaveBeenCalledTimes(1);
  });
});
