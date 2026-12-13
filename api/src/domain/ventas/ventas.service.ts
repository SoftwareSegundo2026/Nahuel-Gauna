import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { allocateFefo } from '../services/fefo-allocation';
import { DetalleVenta } from '../entities/detalle-venta.entity';
import { Lote } from '../entities/lote.entity';
import { Medicamento } from '../entities/medicamento.entity';
import { Venta } from '../entities/venta.entity';
import { CreateVentaDto } from './dto/create-venta.dto';
import { DetalleVentaResponseDto, VentaResponseDto } from './dto/venta-response.dto';
import { VentasRepository } from './ventas.repository';

interface PreparedLine {
  medicamento: Medicamento;
  cantidad: number;
  precioCentavos: number;
  allocations: Array<{ lote: Lote; cantidad: number }>;
}

@Injectable()
export class VentasService {
  constructor(private readonly repository: VentasRepository) {}

  async create(input: CreateVentaDto): Promise<VentaResponseDto> {
    return this.repository.transaction(async (transaction) => {
      const today = new Date().toISOString().slice(0, 10);
      const items = [...input.items].sort((left, right) => left.medicamentoId - right.medicamentoId);
      const healthFund =
        input.obraSocialId === undefined
          ? null
          : await transaction.findObraSocial(input.obraSocialId);
      if (input.obraSocialId !== undefined && !healthFund) {
        throw new NotFoundException('Obra social inexistente');
      }

      const preparedLines: PreparedLine[] = [];
      for (const item of items) {
        const medicamento = await transaction.findMedicamento(item.medicamentoId);
        if (!medicamento) throw new NotFoundException('Medicamento inexistente');
        if (medicamento.requiereReceta && !item.recetaPresentada) {
          throw new BadRequestException('El medicamento requiere receta presentada');
        }

        const lots = await transaction.findLotsForUpdate(medicamento.id, today);
        const allocations = allocateFefo(lots, item.cantidad, today);

        const lotsById = new Map(lots.map((lot) => [lot.id, lot]));
        preparedLines.push({
          medicamento,
          cantidad: item.cantidad,
          precioCentavos: this.toCents(medicamento.precio),
          allocations: allocations.map((allocation) => {
            const lote = lotsById.get(allocation.lotId);
            if (!lote) throw new ConflictException('El inventario cambió durante la venta');
            return { lote, cantidad: allocation.cantidad };
          }),
        });
      }

      const subtotalCentavos = preparedLines.reduce(
        (sum, line) => sum + line.precioCentavos * line.cantidad,
        0,
      );
      const discountBasisPoints = healthFund ? this.toCents(healthFund.descuento) : 0;
      const discountCentavos = Math.round((subtotalCentavos * discountBasisPoints) / 10000);
      const totalCentavos = subtotalCentavos - discountCentavos;

      const venta = await transaction.saveVenta({
        subtotal: this.fromCents(subtotalCentavos),
        descuentoAplicado: healthFund?.descuento ?? '0.00',
        total: this.fromCents(totalCentavos),
        obraSocial: healthFund,
      });

      const lotsToUpdate = new Map<number, Lote>();
      const detailInputs: Partial<DetalleVenta>[] = [];
      for (const line of preparedLines) {
        for (const allocation of line.allocations) {
          allocation.lote.cantidad -= allocation.cantidad;
          lotsToUpdate.set(allocation.lote.id, allocation.lote);
          detailInputs.push({
            cantidad: allocation.cantidad,
            precioUnitario: this.fromCents(line.precioCentavos),
            venta,
            lote: allocation.lote,
          });
        }
      }

      await transaction.saveLots([...lotsToUpdate.values()]);
      await transaction.saveDetalles(detailInputs);
      const savedSale = await transaction.findVenta(venta.id);
      if (!savedSale) throw new NotFoundException('No se pudo recuperar la venta creada');
      return this.toResponse(savedSale);
    });
  }

  async getById(id: number): Promise<VentaResponseDto> {
    const venta = await this.repository.findById(id);
    if (!venta) throw new NotFoundException('Venta inexistente');
    return this.toResponse(venta);
  }

  private toCents(amount: string): number {
    const [whole = '0', fraction = ''] = amount.split('.');
    return Number(whole) * 100 + Number(fraction.padEnd(2, '0').slice(0, 2));
  }

  private fromCents(cents: number): string {
    const whole = Math.floor(cents / 100);
    const fraction = cents % 100;
    return `${whole}.${fraction.toString().padStart(2, '0')}`;
  }

  private toResponse(venta: Venta): VentaResponseDto {
    const details: DetalleVentaResponseDto[] = (venta.detalles ?? []).map((detail) => ({
      loteId: detail.lote.id,
      codigoLote: detail.lote.codigo,
      medicamentoId: detail.lote.medicamento.id,
      medicamentoNombre: detail.lote.medicamento.nombre,
      cantidad: detail.cantidad,
      precioUnitario: detail.precioUnitario,
    }));

    return {
      id: venta.id,
      fecha: venta.fecha,
      subtotal: venta.subtotal,
      descuentoAplicado: venta.descuentoAplicado,
      total: venta.total,
      obraSocialId: venta.obraSocial?.id ?? null,
      detalles: details,
    };
  }
}
