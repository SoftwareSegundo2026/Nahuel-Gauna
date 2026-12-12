import 'dotenv/config';
import * as bcrypt from 'bcryptjs';
import { AppDataSource } from './data-source';
import { DetalleVenta } from '../domain/entities/detalle-venta.entity';
import { Lote } from '../domain/entities/lote.entity';
import { Medicamento } from '../domain/entities/medicamento.entity';
import { ObraSocial } from '../domain/entities/obra-social.entity';
import { PrincipioActivo } from '../domain/entities/principio-activo.entity';
import { Usuario, UserRole } from '../domain/entities/usuario.entity';
import { Venta } from '../domain/entities/venta.entity';

async function seed(): Promise<void> {
  await AppDataSource.initialize();
  try {
    await AppDataSource.transaction(async (manager) => {
      const activeNames = ['Paracetamol', 'Ibuprofeno', 'Amoxicilina', 'Loratadina'];
      const actives = await Promise.all(
        activeNames.map(async (nombre) => {
          const repository = manager.getRepository(PrincipioActivo);
          const existing = await repository.findOne({ where: { nombre } });
          return existing ?? repository.save(repository.create({ nombre }));
        }),
      );

      const productRows = [
        { nombre: 'Paracetamol 500 mg', precio: '1200.00', requiereReceta: false },
        { nombre: 'Ibuprofeno 400 mg', precio: '1650.00', requiereReceta: false },
        { nombre: 'Amoxicilina 500 mg', precio: '3200.00', requiereReceta: true },
        { nombre: 'Loratadina 10 mg', precio: '2100.00', requiereReceta: false },
      ];
      const products: Medicamento[] = [];
      for (const [index, row] of productRows.entries()) {
        const repository = manager.getRepository(Medicamento);
        let medicine = await repository.findOne({
          where: { nombre: row.nombre },
          relations: { principiosActivos: true },
        });
        if (!medicine) {
          medicine = await repository.save(
            repository.create({ ...row, principiosActivos: [actives[index]!] }),
          );
        }
        products.push(medicine);

        for (const [batchIndex, expirationDays] of [15, 365].entries()) {
          const codigo = `SEED-${index + 1}-LOTE-${batchIndex + 1}`;
          const batchRepository = manager.getRepository(Lote);
          const existingBatch = await batchRepository.findOne({ where: { codigo } });
          if (!existingBatch) {
            const expiration = new Date();
            expiration.setUTCDate(expiration.getUTCDate() + expirationDays);
            await batchRepository.save(
              batchRepository.create({
                codigo,
                cantidad: 50,
                fechaVencimiento: expiration.toISOString().slice(0, 10),
                costo: '500.00',
                medicamento: medicine,
              }),
            );
          }
        }
      }

      const healthFundRows = [
        { nombre: 'Salud Integral', descuento: '15.00' },
        { nombre: 'Cobertura Federal', descuento: '25.00' },
      ];
      for (const row of healthFundRows) {
        const repository = manager.getRepository(ObraSocial);
        if (!(await repository.findOne({ where: { nombre: row.nombre } }))) {
          await repository.save(repository.create(row));
        }
      }

      if (
        process.env.ADMIN_EMAIL &&
        process.env.ADMIN_PASSWORD &&
        !(await manager.getRepository(Usuario).findOne({ where: { email: process.env.ADMIN_EMAIL } }))
      ) {
        const users = manager.getRepository(Usuario);
        await users.save(
          users.create({
            email: process.env.ADMIN_EMAIL.toLowerCase(),
            passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
            role: UserRole.ADMIN,
          }),
        );
      }

      const sales = manager.getRepository(Venta);
      if ((await sales.count()) === 0) {
        const batch = await manager.getRepository(Lote).findOne({
          where: { medicamento: { id: products[0]!.id }, codigo: 'SEED-1-LOTE-2' },
          relations: { medicamento: true },
        });
        const healthFund = await manager
          .getRepository(ObraSocial)
          .findOneByOrFail({ nombre: 'Salud Integral' });
        if (batch && batch.cantidad > 0) {
          batch.cantidad -= 1;
          await manager.getRepository(Lote).save(batch);
          const subtotal = Number(products[0]!.precio);
          const total = Math.round(subtotal * (1 - Number(healthFund.descuento) / 100) * 100) / 100;
          const sale = await sales.save(
            sales.create({
              subtotal: subtotal.toFixed(2),
              descuentoAplicado: healthFund.descuento,
              total: total.toFixed(2),
              obraSocial: healthFund,
            }),
          );
          await manager.getRepository(DetalleVenta).save(
            manager.getRepository(DetalleVenta).create({
              cantidad: 1,
              precioUnitario: products[0]!.precio,
              venta: sale,
              lote: batch,
            }),
          );
        }
      }
    });
  } finally {
    await AppDataSource.destroy();
  }
}

void seed().catch((error: unknown) => {
  console.error('Falló el seed de Farmacia', error);
  process.exitCode = 1;
});
