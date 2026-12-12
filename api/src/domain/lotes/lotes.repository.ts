import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
