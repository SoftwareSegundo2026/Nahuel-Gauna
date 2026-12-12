import { ConflictException } from '@nestjs/common';

export interface AvailableLot {
  id: number;
  cantidad: number;
  fechaVencimiento: string;
}

export interface LotAllocation {
  lotId: number;
  cantidad: number;
}

export function allocateFefo(
  lots: readonly AvailableLot[],
  requestedQuantity: number,
  today: string,
): LotAllocation[] {
  if (!Number.isInteger(requestedQuantity) || requestedQuantity <= 0) {
    throw new ConflictException('La cantidad solicitada debe ser un entero positivo');
  }

  const availableLots = [...lots]
    .filter((lot) => lot.fechaVencimiento >= today && lot.cantidad > 0)
    .sort((left, right) => {
      const byExpiration = left.fechaVencimiento.localeCompare(right.fechaVencimiento);
      return byExpiration || left.id - right.id;
    });

  const totalAvailable = availableLots.reduce((sum, lot) => sum + lot.cantidad, 0);
  if (totalAvailable < requestedQuantity) {
    throw new ConflictException('Stock vigente insuficiente');
  }

  let remaining = requestedQuantity;
  const allocations: LotAllocation[] = [];
  for (const lot of availableLots) {
    if (remaining === 0) break;
    const allocated = Math.min(remaining, lot.cantidad);
    allocations.push({ lotId: lot.id, cantidad: allocated });
    remaining -= allocated;
  }

  return allocations;
}
