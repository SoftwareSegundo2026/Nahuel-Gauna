import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import Database from 'better-sqlite3';

export function ensurePositiveId(id: number): void {
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new BadRequestException('El identificador debe ser un entero positivo.');
  }
}

export function requireResource<T>(resource: T | undefined, label: string): T {
  if (!resource) {
    throw new NotFoundException(`${label} no encontrado.`);
  }
  return resource;
}

export function throwIfForeignKeyConflict(error: unknown): never {
  if (error instanceof Database.SqliteError && error.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    throw new ConflictException('No se puede eliminar el recurso porque tiene relaciones asociadas.');
  }
  throw error;
}
