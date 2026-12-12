import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ObraSocial } from '../entities/obra-social.entity';

@Injectable()
export class ObrasSocialesRepository {
  constructor(
    @InjectRepository(ObraSocial)
    private readonly healthFunds: Repository<ObraSocial>,
  ) {}

  list(): Promise<ObraSocial[]> {
    return this.healthFunds.find({ order: { nombre: 'ASC' } });
  }
}
