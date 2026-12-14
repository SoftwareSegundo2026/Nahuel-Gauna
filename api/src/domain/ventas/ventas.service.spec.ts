import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Medicamento } from '../entities/medicamento.entity';
import { Lote } from '../entities/lote.entity';
import { ObraSocial } from '../entities/obra-social.entity';
import { Venta } from '../entities/venta.entity';
import { VentaTransaction, VentasRepository } from './ventas.repository';
import { VentasService } from './ventas.service';

describe('VentasService', () => {
  const medicine = Object.assign(new Medicamento(), {
    id: 1,
    nombre: 'Medicamento A',
    precio: '12.50',
    requiereReceta: false,
  });
  const firstLot = Object.assign(new Lote(), {
    id: 11,
    codigo: 'LOTE-CERCA',
    cantidad: 2,
    fechaVencimiento: '2027-01-01',
    medicamento: medicine,
  });
  const secondLot = Object.assign(new Lote(), {
    id: 12,
    codigo: 'LOTE-LEJOS',
    cantidad: 5,
    fechaVencimiento: '2027-06-01',
    medicamento: medicine,
  });
  const healthFund = Object.assign(new ObraSocial(), {
    id: 7,
    nombre: 'Cobertura',
    descuento: '15.00',
  });

  let tx: jest.Mocked<VentaTransaction>;
  let repository: jest.Mocked<VentasRepository>;
  let service: VentasService;

  beforeEach(() => {
    Object.assign(firstLot, { cantidad: 2 });
    Object.assign(secondLot, { cantidad: 5 });
    tx = {
      findMedicamento: jest.fn().mockResolvedValue(medicine),
      findObraSocial: jest.fn().mockResolvedValue(healthFund),
      findLotsForUpdate: jest.fn().mockResolvedValue([secondLot, firstLot]),
      saveLots: jest.fn().mockImplementation(async (lots: Lote[]) => lots),
      saveVenta: jest.fn().mockImplementation(async (sale: Partial<Venta>) =>
        Object.assign(new Venta(), sale, { id: 100, fecha: new Date('2026-12-12T00:00:00Z') }),
      ),
      saveDetalles: jest.fn().mockImplementation(async (details) => details),
      findVenta: jest.fn().mockImplementation(async (id: number) => {
        const sale = Object.assign(new Venta(), {
          id,
          fecha: new Date('2026-12-12T00:00:00Z'),
          subtotal: '37.50',
          descuentoAplicado: '15.00',
          total: '31.87',
          obraSocial: healthFund,
          detalles: [
            Object.assign({ cantidad: 2, precioUnitario: '12.50' }, { lote: firstLot }),
            Object.assign({ cantidad: 1, precioUnitario: '12.50' }, { lote: secondLot }),
          ],
        });
        return sale;
      }),
    };
    repository = {
      transaction: jest.fn().mockImplementation((operation) => operation(tx)),
      findById: jest.fn(),
    } as unknown as jest.Mocked<VentasRepository>;
    service = new VentasService(repository);
  });

  it('creates a FEFO sale, splitting quantity and applying the health fund discount', async () => {
    const result = await service.create({
      items: [{ medicamentoId: 1, cantidad: 3, recetaPresentada: false }],
      obraSocialId: 7,
    });

    expect(tx.findLotsForUpdate).toHaveBeenCalledWith(1, expect.any(String));
    expect(tx.saveLots).toHaveBeenCalledWith([firstLot, secondLot]);
    expect(firstLot.cantidad).toBe(0);
    expect(secondLot.cantidad).toBe(4);
    expect(tx.saveDetalles).toHaveBeenCalledWith([
      expect.objectContaining({ cantidad: 2, lote: firstLot, precioUnitario: '12.50' }),
      expect.objectContaining({ cantidad: 1, lote: secondLot, precioUnitario: '12.50' }),
    ]);
    expect(tx.saveVenta).toHaveBeenCalledWith(
      expect.objectContaining({ subtotal: '37.50', descuentoAplicado: '15.00', total: '31.87' }),
    );
    expect(result).toMatchObject({ subtotal: '37.50', total: '31.87', detalles: expect.any(Array) });
  });

  it('rejects a required prescription before saving inventory or a sale', async () => {
    tx.findMedicamento.mockResolvedValueOnce(
      Object.assign(new Medicamento(), { ...medicine, requiereReceta: true }),
    );

    await expect(
      service.create({ items: [{ medicamentoId: 1, cantidad: 1, recetaPresentada: false }] }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(tx.saveVenta).not.toHaveBeenCalled();
    expect(tx.saveLots).not.toHaveBeenCalled();
  });

  it('allows omitting the prescription flag for medicines that do not require one', async () => {
    const result = await service.create({ items: [{ medicamentoId: 1, cantidad: 1 }] });
    expect(result.id).toBe(100);
    expect(tx.saveVenta).toHaveBeenCalled();
  });

  it('rejects insufficient valid stock and does not persist a sale', async () => {
    tx.findLotsForUpdate.mockResolvedValueOnce([
      Object.assign(new Lote(), { ...firstLot, cantidad: 1, fechaVencimiento: '2020-01-01' }),
    ]);

    await expect(
      service.create({ items: [{ medicamentoId: 1, cantidad: 1, recetaPresentada: false }] }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(tx.saveVenta).not.toHaveBeenCalled();
    expect(tx.saveLots).not.toHaveBeenCalled();
  });

  it('does not persist any line when a later item has insufficient stock', async () => {
    const secondMedicine = Object.assign(new Medicamento(), {
      id: 2,
      nombre: 'Medicamento C',
      precio: '5.00',
      requiereReceta: false,
    });
    tx.findMedicamento
      .mockResolvedValueOnce(medicine)
      .mockResolvedValueOnce(secondMedicine);
    tx.findLotsForUpdate
      .mockResolvedValueOnce([firstLot])
      .mockResolvedValueOnce([]);

    await expect(
      service.create({
        items: [
          { medicamentoId: 1, cantidad: 1, recetaPresentada: false },
          { medicamentoId: 2, cantidad: 1, recetaPresentada: false },
        ],
      }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(tx.saveVenta).not.toHaveBeenCalled();
    expect(tx.saveLots).not.toHaveBeenCalled();
    expect(tx.saveDetalles).not.toHaveBeenCalled();
  });

  it('returns 404 when querying a missing sale', async () => {
    repository.findById.mockResolvedValue(null);
    await expect(service.getById(999)).rejects.toBeInstanceOf(NotFoundException);
  });
});
