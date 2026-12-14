import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { ObraSocial } from '../entities/obra-social.entity';
import { CreateObraSocialDto } from './dto/create-obra-social.dto';
import { ObraSocialResponseDto } from './dto/obra-social-response.dto';
import { UpdateObraSocialDto } from './dto/update-obra-social.dto';
import { ObrasSocialesRepository } from './obras-sociales.repository';

@Injectable()
export class ObrasSocialesService {
  constructor(private readonly repository: ObrasSocialesRepository) {}

  async list(): Promise<ObraSocialResponseDto[]> {
    const healthFunds = await this.repository.list();
    return healthFunds.map((healthFund) => this.toResponse(healthFund));
  }

  async getById(id: number): Promise<ObraSocialResponseDto> {
    const healthFund = await this.repository.findById(id);
    if (!healthFund) throw new NotFoundException('Obra social inexistente');
    return this.toResponse(healthFund);
  }

  async create(input: CreateObraSocialDto): Promise<ObraSocialResponseDto> {
    const nombre = input.nombre.trim();
    if (await this.repository.findByName(nombre)) {
      throw new ConflictException('La obra social ya está registrada');
    }
    try {
      const saved = await this.repository.save(
        this.repository.create({ nombre, descuento: input.descuento.toFixed(2) }),
      );
      return this.toResponse(saved);
    } catch (error: unknown) {
      if (this.isUniqueViolation(error)) throw new ConflictException('La obra social ya está registrada');
      throw error;
    }
  }

  async update(id: number, input: UpdateObraSocialDto): Promise<ObraSocialResponseDto> {
    const healthFund = await this.repository.findById(id);
    if (!healthFund) throw new NotFoundException('Obra social inexistente');
    const nombre = input.nombre?.trim() ?? healthFund.nombre;
    if (input.nombre !== undefined && nombre.length === 0) {
      throw new ConflictException('El nombre no puede estar vacío');
    }
    const duplicate = await this.repository.findByName(nombre);
    if (duplicate && duplicate.id !== id) throw new ConflictException('La obra social ya está registrada');
    Object.assign(healthFund, {
      nombre,
      descuento: input.descuento === undefined ? healthFund.descuento : input.descuento.toFixed(2),
    });
    try {
      const result = await this.repository.updateIfUnreferenced(healthFund);
      if (result === 'missing') throw new NotFoundException('Obra social inexistente');
      if (result === 'referenced') {
        throw new ConflictException(
          'No se puede cambiar el nombre de una obra social asociada a ventas históricas',
        );
      }
      return this.toResponse(healthFund);
    } catch (error: unknown) {
      if (this.isUniqueViolation(error)) throw new ConflictException('La obra social ya está registrada');
      throw error;
    }
  }

  async remove(id: number): Promise<void> {
    const healthFund = await this.repository.findById(id);
    if (!healthFund) throw new NotFoundException('Obra social inexistente');
    try {
      const result = await this.repository.delete(id);
      if (result === 'referenced') {
        throw new ConflictException('No se puede eliminar una obra social asociada a ventas históricas');
      }
    } catch (error: unknown) {
      if (this.isForeignKeyViolation(error)) throw new ConflictException('La obra social está referenciada');
      throw error;
    }
  }

  private toResponse(healthFund: ObraSocial): ObraSocialResponseDto {
    return {
      id: healthFund.id,
      nombre: healthFund.nombre,
      descuento: healthFund.descuento,
    };
  }

  private isUniqueViolation(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError: unknown = error.driverError;
    return typeof driverError === 'object' && driverError !== null && 'code' in driverError && driverError.code === '23505';
  }

  private isForeignKeyViolation(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError: unknown = error.driverError;
    return typeof driverError === 'object' && driverError !== null && 'code' in driverError && driverError.code === '23503';
  }
}
