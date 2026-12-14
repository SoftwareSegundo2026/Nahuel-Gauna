import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DetalleVenta } from '../entities/detalle-venta.entity';
import { Lote } from '../entities/lote.entity';
import { Medicamento } from '../entities/medicamento.entity';
import { ListLotesQueryDto } from './dto/list-lotes-query.dto';

@Injectable()
export class LotesRepository {
  constructor(
    @InjectRepository(Lote)
    private readonly lots: Repository<Lote>,
    @InjectRepository(Medicamento)
    private readonly medicines: Repository<Medicamento>,
  ) {}

  findMedicine(id: number): Promise<Medicamento | null> {
    return this.medicines.findOneBy({ id });
  }

  findByCode(codigo: string): Promise<Lote | null> {
    return this.lots.findOne({ where: { codigo } });
  }

  create(lote: Partial<Lote>): Lote {
    return this.lots.create(lote);
  }

  save(lote: Lote): Promise<Lote> {
    return this.lots.save(lote);
  }

  saveIfUnreferenced(lote: Lote): Promise<'saved' | 'referenced'> {
    return this.lots.manager.transaction(async (manager) => {
      const repository = manager.getRepository(Lote);
      const lockedRow = await repository
        .createQueryBuilder('lote')
        .where('lote.id = :id', { id: lote.id })
        .setLock('pessimistic_write')
        .getOne();
      if (!lockedRow) return 'referenced';
      const hasDetails = await manager
        .getRepository(DetalleVenta)
        .createQueryBuilder('detalle')
        .innerJoin('detalle.lote', 'lote')
        .where('lote.id = :id', { id: lote.id })
        .getExists();
      if (hasDetails) return 'referenced';
      const lockedLot = await repository.findOne({
        where: { id: lote.id },
        relations: { medicamento: true },
      });
      if (!lockedLot) return 'referenced';
      Object.assign(lockedLot, {
        codigo: lote.codigo,
        cantidad: lote.cantidad,
        fechaVencimiento: lote.fechaVencimiento,
        costo: lote.costo,
      });
      const medicine = await manager
        .getRepository(Medicamento)
        .findOneByOrFail({ id: lote.medicamento.id });
      lockedLot.medicamento = medicine;
      await repository.save(lockedLot);
      return 'saved';
    });
  }

  deleteIfUnreferenced(id: number): Promise<'deleted' | 'referenced'> {
    return this.lots.manager.transaction(async (manager) => {
      const repository = manager.getRepository(Lote);
      const lockedLot = await repository
        .createQueryBuilder('lote')
        .where('lote.id = :id', { id })
        .setLock('pessimistic_write')
        .getOne();
      if (!lockedLot) return 'referenced';
      const hasDetails = await manager
        .getRepository(DetalleVenta)
        .createQueryBuilder('detalle')
        .innerJoin('detalle.lote', 'lote')
        .where('lote.id = :id', { id })
        .getExists();
      if (hasDetails) return 'referenced';
      await repository.delete(id);
      return 'deleted';
    });
  }

  findById(id: number): Promise<Lote | null> {
    return this.lots.findOne({ where: { id }, relations: { medicamento: true } });
  }

  hasSales(id: number): Promise<boolean> {
    return this.lots.manager
      .getRepository(DetalleVenta)
      .createQueryBuilder('detalle')
      .where('detalle.loteId = :id', { id })
      .getExists();
  }

  async list(query: ListLotesQueryDto, today: string): Promise<Lote[]> {
    const builder = this.lots
      .createQueryBuilder('lote')
      .innerJoinAndSelect('lote.medicamento', 'medicamento');
    if (query.medicamentoId !== undefined) {
      builder.andWhere('lote.medicamentoId = :medicamentoId', {
        medicamentoId: query.medicamentoId,
      });
    }

    if (query.vencidos) {
      builder.andWhere('lote.fechaVencimiento < :today', { today });
    } else {
      builder.andWhere('lote.fechaVencimiento >= :today', { today });
    }

    return builder.orderBy('lote.fechaVencimiento', 'ASC').addOrderBy('lote.id', 'ASC').getMany();
  }
}
