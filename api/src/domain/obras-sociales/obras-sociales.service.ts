import { Injectable } from '@nestjs/common';
import { ObraSocial } from '../entities/obra-social.entity';
import { ObraSocialResponseDto } from './dto/obra-social-response.dto';
import { ObrasSocialesRepository } from './obras-sociales.repository';

@Injectable()
export class ObrasSocialesService {
  constructor(private readonly repository: ObrasSocialesRepository) {}

  async list(): Promise<ObraSocialResponseDto[]> {
    const healthFunds = await this.repository.list();
    return healthFunds.map((healthFund) => this.toResponse(healthFund));
  }

  private toResponse(healthFund: ObraSocial): ObraSocialResponseDto {
    return {
      id: healthFund.id,
      nombre: healthFund.nombre,
      descuento: healthFund.descuento,
    };
  }
}
