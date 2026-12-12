import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { Lote } from '../entities/lote.entity';
import { CreateLoteDto } from './dto/create-lote.dto';
import { ListLotesQueryDto } from './dto/list-lotes-query.dto';
import { LoteResponseDto } from './dto/lote-response.dto';
import { LotesRepository } from './lotes.repository';

@Injectable()
export class LotesService {
  constructor(private readonly repository: LotesRepository) {}

  async create(input: CreateLoteDto): Promise<LoteResponseDto> {
    const medicine = await this.repository.findMedicine(input.medicamentoId);
    if (!medicine) throw new NotFoundException('Medicamento inexistente');

    const codigo = input.codigo.trim();
    if (await this.repository.findByCode(codigo)) {
      throw new ConflictException('El código de lote ya está registrado');
    }

    const lote = this.repository.create({
      codigo,
      cantidad: input.cantidad,
      fechaVencimiento: input.fechaVencimiento,
      costo: input.costo.toFixed(2),
      medicamento: medicine,
    });

    try {
      return this.toResponse(await this.repository.save(lote));
    } catch (error: unknown) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException('El código de lote ya está registrado');
      }
      throw error;
    }
  }

  async list(query: ListLotesQueryDto): Promise<LoteResponseDto[]> {
    if (query.medicamentoId !== undefined) {
      const medicine = await this.repository.findMedicine(query.medicamentoId);
      if (!medicine) throw new NotFoundException('Medicamento inexistente');
    }

    const today = new Date().toISOString().slice(0, 10);
    return (await this.repository.list(query, today)).map((lote) => this.toResponse(lote));
  }

  private toResponse(lote: Lote): LoteResponseDto {
    return {
      id: lote.id,
      medicamentoId: lote.medicamento.id,
      codigo: lote.codigo,
      cantidad: lote.cantidad,
      fechaVencimiento: lote.fechaVencimiento,
    };
  }

  private isUniqueViolation(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError: unknown = error.driverError;
    return (
      typeof driverError === 'object' &&
      driverError !== null &&
      'code' in driverError &&
      typeof driverError.code === 'string' &&
      driverError.code === '23505'
    );
  }
}
