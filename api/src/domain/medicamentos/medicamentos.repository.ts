import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lote } from '../entities/lote.entity';
import { Medicamento } from '../entities/medicamento.entity';
import { PrincipioActivo } from '../entities/principio-activo.entity';
import { ListMedicamentosQueryDto } from './dto/list-medicamentos-query.dto';

@Injectable()
export class MedicamentosRepository {
  constructor(
    @InjectRepository(Medicamento)
    private readonly medicines: Repository<Medicamento>,
    @InjectRepository(PrincipioActivo)
    private readonly activeIngredients: Repository<PrincipioActivo>,
    @InjectRepository(Lote)
    private readonly lots: Repository<Lote>,
  ) {}

  async list(query: ListMedicamentosQueryDto): Promise<[Medicamento[], number]> {
    const builder = this.medicines
      .createQueryBuilder('medicamento')
      .leftJoinAndSelect('medicamento.principiosActivos', 'principioActivo');

    if (query.buscar?.trim()) {
      builder.andWhere('LOWER(medicamento.nombre) LIKE LOWER(:search)', {
        search: `%${query.buscar.trim()}%`,
      });
    }
    if (query.requiereReceta !== undefined) {
      builder.andWhere('medicamento.requiereReceta = :requiresPrescription', {
        requiresPrescription: query.requiereReceta,
      });
    }

    return builder
      .orderBy(`medicamento.${query.ordenarPor}`, query.orden)
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();
  }

  findById(id: number): Promise<Medicamento | null> {
    return this.medicines.findOne({
      where: { id },
      relations: { principiosActivos: true, lotes: true },
      order: { lotes: { fechaVencimiento: 'ASC' } },
    });
  }

  findByName(nombre: string): Promise<PrincipioActivo | null> {
    return this.activeIngredients.findOne({ where: { nombre } });
  }

  createPrincipioActivo(nombre: string): Promise<PrincipioActivo> {
    return this.activeIngredients.save(this.activeIngredients.create({ nombre }));
  }

  save(medicamento: Medicamento): Promise<Medicamento> {
    return this.medicines.save(medicamento);
  }

  create(medicamento: Partial<Medicamento>): Medicamento {
    return this.medicines.create(medicamento);
  }

  async hasLots(id: number): Promise<boolean> {
    return (await this.lots.count({ where: { medicamento: { id } } })) > 0;
  }

  async delete(id: number): Promise<void> {
    await this.medicines.delete(id);
  }
}
