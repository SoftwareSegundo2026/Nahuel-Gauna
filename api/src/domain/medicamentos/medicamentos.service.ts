import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Medicamento } from '../entities/medicamento.entity';
import { PrincipioActivo } from '../entities/principio-activo.entity';
import { CreateMedicamentoDto } from './dto/create-medicamento.dto';
import { ListMedicamentosQueryDto } from './dto/list-medicamentos-query.dto';
import {
  LoteSummaryDto,
  MedicamentoResponseDto,
  MedicamentosPageDto,
} from './dto/medicamento-response.dto';
import { UpdateMedicamentoDto } from './dto/update-medicamento.dto';
import { MedicamentosRepository } from './medicamentos.repository';

@Injectable()
export class MedicamentosService {
  constructor(private readonly repository: MedicamentosRepository) {}

  async list(query: ListMedicamentosQueryDto): Promise<MedicamentosPageDto> {
    const [medicines, total] = await this.repository.list(query);
    return {
      items: medicines.map((medicine) => this.toResponse(medicine)),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async getById(id: number): Promise<MedicamentoResponseDto> {
    const medicine = await this.repository.findById(id);
    if (!medicine) throw new NotFoundException('Medicamento inexistente');
    return this.toResponse(medicine);
  }

  async create(input: CreateMedicamentoDto): Promise<MedicamentoResponseDto> {
    const principiosActivos = await this.resolveActiveIngredients(input.principiosActivos);
    const medicine = this.repository.create({
      nombre: input.nombre.trim(),
      precio: input.precio.toFixed(2),
      requiereReceta: input.requiereReceta,
      principiosActivos,
    });
    return this.toResponse(await this.repository.save(medicine));
  }

  async update(id: number, input: UpdateMedicamentoDto): Promise<MedicamentoResponseDto> {
    const medicine = await this.repository.findById(id);
    if (!medicine) throw new NotFoundException('Medicamento inexistente');

    if (input.nombre !== undefined) medicine.nombre = input.nombre.trim();
    if (input.precio !== undefined) medicine.precio = input.precio.toFixed(2);
    if (input.requiereReceta !== undefined) medicine.requiereReceta = input.requiereReceta;
    if (input.principiosActivos !== undefined) {
      medicine.principiosActivos = await this.resolveActiveIngredients(input.principiosActivos);
    }

    return this.toResponse(await this.repository.save(medicine));
  }

  async delete(id: number): Promise<void> {
    const medicine = await this.repository.findById(id);
    if (!medicine) throw new NotFoundException('Medicamento inexistente');
    if (await this.repository.hasLots(id)) {
      throw new ConflictException('No se puede eliminar un medicamento con lotes asociados');
    }
    await this.repository.delete(id);
  }

  private async resolveActiveIngredients(names: readonly string[]): Promise<PrincipioActivo[]> {
    const normalizedNames = [...new Set(names.map((name) => name.trim()))];
    if (normalizedNames.length !== names.length) {
      throw new BadRequestException('No se permiten principios activos repetidos');
    }

    const result: PrincipioActivo[] = [];
    for (const nombre of normalizedNames) {
      const existing = await this.repository.findByName(nombre);
      result.push(existing ?? (await this.repository.createPrincipioActivo(nombre)));
    }
    return result;
  }

  private toResponse(medicine: Medicamento): MedicamentoResponseDto {
    const lots: LoteSummaryDto[] = (medicine.lotes ?? []).map((lot) => ({
      id: lot.id,
      codigo: lot.codigo,
      cantidad: lot.cantidad,
      fechaVencimiento: lot.fechaVencimiento,
    }));

    return {
      id: medicine.id,
      nombre: medicine.nombre,
      precio: medicine.precio,
      requiereReceta: medicine.requiereReceta,
      principiosActivos: (medicine.principiosActivos ?? []).map((active) => active.nombre),
      lotes: lots,
    };
  }
}
