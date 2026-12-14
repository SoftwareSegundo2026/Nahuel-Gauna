import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ObraSocial } from '../entities/obra-social.entity';
import { Venta } from '../entities/venta.entity';

@Injectable()
export class ObrasSocialesRepository {
  constructor(
    @InjectRepository(ObraSocial)
    private readonly healthFunds: Repository<ObraSocial>,
  ) {}

  list(): Promise<ObraSocial[]> {
    return this.healthFunds.find({ order: { nombre: 'ASC' } });
  }

  findById(id: number): Promise<ObraSocial | null> {
    return this.healthFunds.findOneBy({ id });
  }

  findByName(nombre: string): Promise<ObraSocial | null> {
    return this.healthFunds.findOneBy({ nombre });
  }

  create(input: Partial<ObraSocial>): ObraSocial {
    return this.healthFunds.create(input);
  }

  save(healthFund: ObraSocial): Promise<ObraSocial> {
    return this.healthFunds.save(healthFund);
  }

  hasSales(id: number): Promise<boolean> {
    return this.healthFunds.manager
      .getRepository(Venta)
      .createQueryBuilder('venta')
      .where('venta.obraSocialId = :id', { id })
      .getExists();
  }

  delete(id: number): Promise<'deleted' | 'referenced'> {
    return this.healthFunds.manager.transaction(async (manager) => {
      const repository = manager.getRepository(ObraSocial);
      const lockedFund = await repository
        .createQueryBuilder('obraSocial')
        .where('obraSocial.id = :id', { id })
        .setLock('pessimistic_write')
        .getOne();
      if (!lockedFund) return 'referenced' as const;
      const hasSales = await manager
        .getRepository(Venta)
        .createQueryBuilder('venta')
        .where('venta.obraSocialId = :id', { id })
        .getExists();
      if (hasSales) return 'referenced' as const;
      await repository.delete(id);
      return 'deleted' as const;
    });
  }

  updateIfUnreferenced(healthFund: ObraSocial): Promise<'saved' | 'missing' | 'referenced'> {
    return this.healthFunds.manager.transaction(async (manager) => {
      const repository = manager.getRepository(ObraSocial);
      const lockedFund = await repository
        .createQueryBuilder('obraSocial')
        .where('obraSocial.id = :id', { id: healthFund.id })
        .setLock('pessimistic_write')
        .getOne();
      if (!lockedFund) return 'missing';
      const hasSales = await manager
        .getRepository(Venta)
        .createQueryBuilder('venta')
        .where('venta.obraSocialId = :id', { id: healthFund.id })
        .getExists();
      if (hasSales && lockedFund.nombre !== healthFund.nombre) return 'referenced';
      Object.assign(lockedFund, {
        nombre: healthFund.nombre,
        descuento: healthFund.descuento,
      });
      await repository.save(lockedFund);
      return 'saved';
    });
  }
}
