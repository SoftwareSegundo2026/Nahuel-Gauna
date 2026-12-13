import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { DetalleVenta } from '../entities/detalle-venta.entity';
import { Lote } from '../entities/lote.entity';
import { Medicamento } from '../entities/medicamento.entity';
import { ObraSocial } from '../entities/obra-social.entity';
import { Venta } from '../entities/venta.entity';

export interface VentaTransaction {
  findMedicamento(id: number): Promise<Medicamento | null>;
  findObraSocial(id: number): Promise<ObraSocial | null>;
  findLotsForUpdate(medicamentoId: number, today: string): Promise<Lote[]>;
  saveLots(lots: Lote[]): Promise<Lote[]>;
  saveVenta(venta: Partial<Venta>): Promise<Venta>;
  saveDetalles(detalles: Partial<DetalleVenta>[]): Promise<DetalleVenta[]>;
  findVenta(id: number): Promise<Venta | null>;
}

@Injectable()
export class VentasRepository {
  constructor(private readonly dataSource: DataSource) {}

  transaction<T>(operation: (context: VentaTransaction) => Promise<T>): Promise<T> {
    return this.dataSource.transaction((manager) => operation(this.createContext(manager)));
  }

  findById(id: number): Promise<Venta | null> {
    return this.dataSource.getRepository(Venta).findOne({
      where: { id },
      relations: {
        obraSocial: true,
        detalles: { lote: { medicamento: true } },
      },
      order: { detalles: { id: 'ASC' } },
    });
  }

  private createContext(manager: EntityManager): VentaTransaction {
    const medicineRepository = manager.getRepository(Medicamento);
    const healthFundRepository = manager.getRepository(ObraSocial);
    const lotRepository = manager.getRepository(Lote);
    const saleRepository = manager.getRepository(Venta);
    const detailRepository = manager.getRepository(DetalleVenta);

    return {
      findMedicamento: (id) => medicineRepository.findOneBy({ id }),
      findObraSocial: (id) => healthFundRepository.findOneBy({ id }),
      findLotsForUpdate: (medicamentoId, today) =>
        lotRepository
          .createQueryBuilder('lote')
          .where('lote."medicamentoId" = :medicamentoId', { medicamentoId })
          .andWhere('lote."fechaVencimiento" >= :today', { today })
          .andWhere('lote.cantidad > 0')
          .orderBy('lote."fechaVencimiento"', 'ASC')
          .addOrderBy('lote.id', 'ASC')
          .setLock('pessimistic_write')
          .getMany(),
      saveLots: (lots) => lotRepository.save(lots),
      saveVenta: (venta) => saleRepository.save(saleRepository.create(venta)),
      saveDetalles: (detalles) => detailRepository.save(detailRepository.create(detalles)),
      findVenta: (id) =>
        saleRepository.findOne({
          where: { id },
          relations: { obraSocial: true, detalles: { lote: { medicamento: true } } },
          order: { detalles: { id: 'ASC' } },
        }),
    };
  }
}
