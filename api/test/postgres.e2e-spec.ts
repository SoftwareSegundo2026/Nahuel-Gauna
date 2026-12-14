import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as Jest from '@jest/globals';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import request from 'supertest';
import { DataSource, In, Like, Repository } from 'typeorm';
import { AppModule } from '../src/app.module';
import { DetalleVenta } from '../src/domain/entities/detalle-venta.entity';
import { Lote } from '../src/domain/entities/lote.entity';
import { Medicamento } from '../src/domain/entities/medicamento.entity';
import { ObraSocial } from '../src/domain/entities/obra-social.entity';
import { PrincipioActivo } from '../src/domain/entities/principio-activo.entity';
import { Usuario } from '../src/domain/entities/usuario.entity';
import { Venta } from '../src/domain/entities/venta.entity';

const testPrefix = `IT-${Date.now()}`;

Jest.describe('PostgreSQL integration (real migrations and transactions)', () => {
    let app: INestApplication;
    let dataSource: DataSource;
    let adminToken: string;
    let clientToken: string;
    let medicines: Repository<Medicamento>;
    let lots: Repository<Lote>;
    let sales: Repository<Venta>;
    let details: Repository<DetalleVenta>;
    let users: Repository<Usuario>;
    let healthFunds: Repository<ObraSocial>;

    Jest.beforeAll(async () => {
      if (!process.env.DATABASE_URL) {
        throw new Error('DATABASE_URL es obligatorio para la suite PostgreSQL de integración');
      }
      let databaseName: string;
      try {
        databaseName = new URL(process.env.DATABASE_URL).pathname.toLowerCase();
      } catch {
        throw new Error('DATABASE_URL debe ser una URI válida de PostgreSQL para la suite de integración');
      }
      if (!databaseName.includes('test')) {
        throw new Error('La suite PostgreSQL solo puede ejecutarse contra una base cuyo nombre incluya test');
      }
      if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET es obligatorio para la suite PostgreSQL de integración');
      }
      if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
        throw new Error('La suite requiere ADMIN_EMAIL y ADMIN_PASSWORD provisionados por el seed');
      }

      const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();
      app = moduleFixture.createNestApplication();
      app.setGlobalPrefix('api');
      const swaggerConfig = new DocumentBuilder()
        .setTitle('Farmacia API test')
        .setVersion('1.0')
        .addBearerAuth()
        .build();
      const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
      SwaggerModule.setup('docs', app, swaggerDocument);
      app.useGlobalPipes(
        new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
      );
      await app.init();

      dataSource = moduleFixture.get(DataSource);
      medicines = dataSource.getRepository(Medicamento);
      lots = dataSource.getRepository(Lote);
      sales = dataSource.getRepository(Venta);
      details = dataSource.getRepository(DetalleVenta);
      users = dataSource.getRepository(Usuario);
      healthFunds = dataSource.getRepository(ObraSocial);

      const adminLogin = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD })
        .expect(201);
      const receivedAdminToken: unknown = adminLogin.body.accessToken;
      if (typeof receivedAdminToken !== 'string') {
        throw new Error('El login ADMIN no devolvió un JWT válido');
      }
      adminToken = receivedAdminToken;

      const clientRegistration = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({ email: `${testPrefix.toLowerCase()}@example.com`, password: 'integration-test-password' })
        .expect(201);
      const receivedClientToken: unknown = clientRegistration.body.accessToken;
      if (typeof receivedClientToken !== 'string') {
        throw new Error('El registro CLIENTE no devolvió un JWT válido');
      }
      clientToken = receivedClientToken;
    });

    Jest.afterAll(async () => {
      if (dataSource?.isInitialized) {
        const testHealthFunds = await healthFunds.find({ where: { nombre: Like(`${testPrefix}-%`) } });
        const healthFundIds = testHealthFunds.map((fund) => fund.id);
        const testLots = await lots.find({ where: { codigo: Like(`${testPrefix}-%`) } });
        const lotIds = testLots.map((lot) => lot.id);
        if (lotIds.length > 0) {
          const affectedDetails = await details.find({
            where: { lote: { id: In(lotIds) } },
            relations: { venta: true },
          });
          const saleIds = [...new Set(affectedDetails.map((detail) => detail.venta.id))];
          if (saleIds.length > 0) {
            await details.delete({ venta: { id: In(saleIds) } });
            await sales.delete({ id: In(saleIds) });
          }
          await details.delete({ lote: { id: In(lotIds) } });
          await lots.delete({ id: In(lotIds) });
        }

        if (healthFundIds.length > 0) {
          const remainingFundSales = await sales.find({
            where: { obraSocial: { id: In(healthFundIds) } },
            relations: { detalles: true },
          });
          const saleIds = remainingFundSales.map((sale) => sale.id);
          if (saleIds.length > 0) {
            await details.delete({ venta: { id: In(saleIds) } });
            await sales.delete({ id: In(saleIds) });
          }
          await healthFunds.delete({ id: In(healthFundIds) });
        }

        const testMedicines = await medicines.find({ where: { nombre: Like(`${testPrefix}-%`) } });
        const medicineIds = testMedicines.map((medicine) => medicine.id);
        if (medicineIds.length > 0) {
          await dataSource
            .createQueryBuilder()
            .delete()
            .from('medicamentos_principios_activos')
            .where('medicamento_id IN (:...medicineIds)', { medicineIds })
            .execute();
        }
          await dataSource.getRepository(PrincipioActivo).delete({ nombre: Like(`${testPrefix}-%`) });

        await medicines.delete({ nombre: Like(`${testPrefix}-%`) });
        await users.delete({ email: `${testPrefix.toLowerCase()}@example.com` });
      }
      await app?.close();
    });

    Jest.it('loads the reproducible seed without duplicates after repeated execution', async () => {
      const seededMedicineNames = [
        'Paracetamol 500 mg',
        'Ibuprofeno 400 mg',
        'Amoxicilina 500 mg',
        'Loratadina 10 mg',
      ];
      Jest.expect(await medicines.countBy({ nombre: In(seededMedicineNames) })).toBe(4);
      Jest.expect(await lots.countBy({ codigo: Like('SEED-%') })).toBe(8);
      Jest.expect(await dataSource.getRepository(ObraSocial).count()).toBe(2);
      Jest.expect(await sales.count()).toBe(1);
      Jest.expect(
        await dataSource.getRepository(PrincipioActivo).countBy({
          nombre: In(['Paracetamol', 'Ibuprofeno', 'Amoxicilina', 'Loratadina']),
        }),
      ).toBe(4);
    });

    Jest.it('publishes the generated OpenAPI contract for all required resources', async () => {
      const response = await request(app.getHttpServer()).get('/docs-json').expect(200);
      Jest.expect(response.body.paths).toEqual(
        Jest.expect.objectContaining({
          '/api/auth/register': Jest.expect.any(Object),
          '/api/auth/login': Jest.expect.any(Object),
          '/api/medicamentos': Jest.expect.any(Object),
          '/api/lotes': Jest.expect.any(Object),
          '/api/lotes/{id}': Jest.expect.objectContaining({
            get: Jest.expect.any(Object),
            put: Jest.expect.any(Object),
            delete: Jest.expect.any(Object),
          }),
          '/api/obras-sociales': Jest.expect.any(Object),
          '/api/obras-sociales/{id}': Jest.expect.objectContaining({
            get: Jest.expect.any(Object),
            put: Jest.expect.any(Object),
            delete: Jest.expect.any(Object),
          }),
          '/api/ventas': Jest.expect.any(Object),
          '/api/ventas/{id}': Jest.expect.any(Object),
        }),
      );
      Jest.expect(response.body.paths['/api/obras-sociales'].post).toBeDefined();
      const ventaItemSchema = response.body.components.schemas.CreateVentaItemDto;
      Jest.expect(ventaItemSchema.properties.recetaPresentada.type).toBe('boolean');
      Jest.expect(ventaItemSchema.required ?? []).not.toContain('recetaPresentada');
      Jest.expect(response.body.paths['/api/medicamentos'].post.security).toEqual([
        { bearer: [] },
      ]);
    });

    Jest.it('searches and paginates persisted medicines through the HTTP contract', async () => {
      const catalogPrefix = `${testPrefix}-CATALOG`;
      for (const suffix of ['ALPHA', 'BETA']) {
        await request(app.getHttpServer())
          .post('/api/medicamentos')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            nombre: `${catalogPrefix}-${suffix}`,
            precio: 10,
            requiereReceta: false,
            principiosActivos: [`${catalogPrefix}-${suffix}-ACTIVE`],
          })
          .expect(201);
      }

      const firstPage = await request(app.getHttpServer())
        .get('/api/medicamentos')
        .query({ buscar: catalogPrefix, requiereReceta: false, page: 1, limit: 1, ordenarPor: 'nombre' })
        .expect(200);
      const secondPage = await request(app.getHttpServer())
        .get('/api/medicamentos')
        .query({ buscar: catalogPrefix, requiereReceta: false, page: 2, limit: 1, ordenarPor: 'nombre' })
        .expect(200);

      Jest.expect(firstPage.body).toMatchObject({ total: 2, page: 1, limit: 1 });
      Jest.expect(secondPage.body).toMatchObject({ total: 2, page: 2, limit: 1 });
      Jest.expect(firstPage.body.items[0].nombre).toBe(`${catalogPrefix}-ALPHA`);
      Jest.expect(secondPage.body.items[0].nombre).toBe(`${catalogPrefix}-BETA`);
    });

    Jest.it('filters persisted lots by medicine and expiration date', async () => {
      const medicine = await createMedicine(0);
      await createLot(medicine, 'FILTER-EXPIRED', 1, -2);
      await createLot(medicine, 'FILTER-CURRENT', 2, 20);

      const expired = await request(app.getHttpServer())
        .get('/api/lotes')
        .query({ medicamentoId: medicine.id, vencidos: true })
        .expect(200);
      const current = await request(app.getHttpServer())
        .get('/api/lotes')
        .query({ medicamentoId: medicine.id, vencidos: false })
        .expect(200);

      Jest.expect(expired.body.map((lot: { codigo: string }) => lot.codigo)).toEqual([
        `${testPrefix}-FILTER-EXPIRED`,
      ]);
      Jest.expect(current.body.map((lot: { codigo: string }) => lot.codigo)).toEqual([
        `${testPrefix}-FILTER-CURRENT`,
      ]);
      Jest.expect([...expired.body, ...current.body].every((lot: object) => !('costo' in lot))).toBe(true);
    });

    Jest.it('creates and updates lots using ADMIN authentication and rejects a client', async () => {
      const medicine = await createMedicine(0);
      const payload = {
        medicamentoId: medicine.id,
        codigo: `${testPrefix}-CRUD-LOT`,
        cantidad: 4,
        fechaVencimiento: futureDate(50),
        costo: 2,
      };
      await request(app.getHttpServer()).post('/api/lotes').set('Authorization', `Bearer ${clientToken}`).send(payload).expect(403);
      const created = await request(app.getHttpServer())
        .post('/api/lotes')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload)
        .expect(201);
      const lotId = Number(created.body.id);
      await request(app.getHttpServer()).get(`/api/lotes/${lotId}`).expect(200).expect(({ body }) => Jest.expect(body).not.toHaveProperty('costo'));
      await request(app.getHttpServer())
        .put(`/api/lotes/${lotId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ cantidad: 8 })
        .expect(200)
        .expect(({ body }) => Jest.expect(body.cantidad).toBe(8));
      await request(app.getHttpServer()).delete(`/api/lotes/${lotId}`).set('Authorization', `Bearer ${adminToken}`).expect(204);
      Jest.expect(await lots.findOneBy({ id: lotId })).toBeNull();
    });

    Jest.it('protects lots and health funds referenced by sales from mutation/deletion', async () => {
      const medicine = await createMedicine(0);
      const lot = await createLot(medicine, 'HISTORY', 2);
      const fund = await healthFunds.save(healthFunds.create({ nombre: `${testPrefix}-FUND`, descuento: '10.00' }));
      await request(app.getHttpServer())
        .post('/api/ventas')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ items: [{ medicamentoId: medicine.id, cantidad: 1 }], obraSocialId: fund.id })
        .expect(201);
      await request(app.getHttpServer())
        .put(`/api/lotes/${lot.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ cantidad: 100 })
        .expect(409);
      const afterSale = await request(app.getHttpServer())
        .get(`/api/ventas/${(await sales.findOneByOrFail({ obraSocial: { id: fund.id } })).id}`)
        .expect(200);
      Jest.expect(afterSale.body.detalles[0].cantidad).toBe(1);
      await request(app.getHttpServer())
        .delete(`/api/lotes/${lot.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(409);
      await request(app.getHttpServer())
        .delete(`/api/obras-sociales/${fund.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(409);
      await request(app.getHttpServer())
        .put(`/api/obras-sociales/${fund.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ descuento: 25 })
        .expect(200);
      const oldSale = await sales.findOne({ where: { obraSocial: { id: fund.id } } });
      Jest.expect(oldSale?.descuentoAplicado).toBe('10.00');
    });

    Jest.it('validates health fund discount bounds and persists valid CRUD operations', async () => {
      const invalid = await request(app.getHttpServer())
        .post('/api/obras-sociales')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: `${testPrefix}-INVALID`, descuento: 100.01 })
        .expect(400);
      Jest.expect(invalid.body).toBeDefined();
      await request(app.getHttpServer())
        .post('/api/obras-sociales')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: `${testPrefix}-INVALID-NEGATIVE`, descuento: -0.01 })
        .expect(400);
      await request(app.getHttpServer())
        .post('/api/obras-sociales')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: `${testPrefix}-INVALID-PRECISION`, descuento: 1.001 })
        .expect(400);

      const created = await request(app.getHttpServer())
        .post('/api/obras-sociales')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ nombre: `${testPrefix}-FUND-CRUD`, descuento: 0 })
        .expect(201);
      const fundId = Number(created.body.id);
      await request(app.getHttpServer()).get(`/api/obras-sociales/${fundId}`).expect(200).expect(({ body }) => {
        Jest.expect(Object.keys(body).sort()).toEqual(['descuento', 'id', 'nombre']);
      });
      await request(app.getHttpServer())
        .put(`/api/obras-sociales/${fundId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ descuento: 100 })
        .expect(200)
        .expect(({ body }) => Jest.expect(body.descuento).toBe('100.00'));
      await request(app.getHttpServer()).delete(`/api/obras-sociales/${fundId}`).set('Authorization', `Bearer ${adminToken}`).expect(204);
      Jest.expect(await healthFunds.findOneBy({ id: fundId })).toBeNull();
    });

    Jest.it('enforces discount range constraints directly in PostgreSQL', async () => {
      for (const [suffix, discount] of [
        ['FUND-LOW', -0.01],
        ['FUND-HIGH', 100.01],
      ] as const) {
        await expect(
          dataSource.query(
            'INSERT INTO "obras_sociales" ("nombre", "descuento") VALUES ($1, $2)',
            [`${testPrefix}-DB-INVALID-${suffix}`, discount],
          ),
        ).rejects.toMatchObject({ driverError: { code: '23514' } });
      }
      for (const discount of [-0.01, 100.01]) {
        await expect(
          dataSource.query(
            'INSERT INTO "ventas" ("subtotal", "descuentoAplicado", "total") VALUES ($1, $2, $3)',
            ['10.00', discount, '0.00'],
          ),
        ).rejects.toMatchObject({ driverError: { code: '23514' } });
      }
    });

    Jest.it('persists a successful FEFO sale with split lots, discount and stock changes', async () => {
      const medicine = await createMedicine(0);
      const firstLot = await createLot(medicine, 'SUCCESS-FEFO-FIRST', 2, 5);
      const secondLot = await createLot(medicine, 'SUCCESS-FEFO-SECOND', 5, 25);
      const fund = await healthFunds.save(
        healthFunds.create({ nombre: `${testPrefix}-SUCCESS-FEFO-FUND`, descuento: '12.50' }),
      );

      const response = await request(app.getHttpServer())
        .post('/api/ventas')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ items: [{ medicamentoId: medicine.id, cantidad: 5 }], obraSocialId: fund.id })
        .expect(201);

      Jest.expect(response.body).toMatchObject({
        subtotal: '50.00',
        descuentoAplicado: '12.50',
        total: '43.75',
        obraSocialId: fund.id,
      });
      Jest.expect(response.body.detalles.map((detail: { loteId: number; cantidad: number }) => ({
        loteId: detail.loteId,
        cantidad: detail.cantidad,
      }))).toEqual([
        { loteId: firstLot.id, cantidad: 2 },
        { loteId: secondLot.id, cantidad: 3 },
      ]);
      Jest.expect((await lots.findOneByOrFail({ id: firstLot.id })).cantidad).toBe(0);
      Jest.expect((await lots.findOneByOrFail({ id: secondLot.id })).cantidad).toBe(2);
      Jest.expect(await details.countBy({ venta: { id: response.body.id } })).toBe(2);
    });

    Jest.it('allows omitting recetaPresentada only for medicines that do not require a prescription', async () => {
      const medicine = await createMedicine(0);
      await createLot(medicine, 'OPTIONAL-PRESCRIPTION', 2);
      await request(app.getHttpServer())
        .post('/api/ventas')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ items: [{ medicamentoId: medicine.id, cantidad: 1 }] })
        .expect(201);

      const prescriptionMedicine = await medicines.save(
        medicines.create({
          nombre: `${testPrefix}-PRESCRIPTION`,
          precio: '10.00',
          requiereReceta: true,
        }),
      );
      await createLot(prescriptionMedicine, 'REQUIRES-PRESCRIPTION', 2);
      await request(app.getHttpServer())
        .post('/api/ventas')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ items: [{ medicamentoId: prescriptionMedicine.id, cantidad: 1 }] })
        .expect(400);
    });

    Jest.it('enforces real JWT authentication and the ADMIN role', async () => {
      const medicine = await createMedicine(0);
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: `${testPrefix.toLowerCase()}-role@example.com`,
          password: 'integration-test-password',
          role: 'ADMIN',
        })
        .expect(400);

      const registeredClient = await users
        .createQueryBuilder('usuario')
        .addSelect('usuario.passwordHash')
        .where('usuario.email = :email', { email: `${testPrefix.toLowerCase()}@example.com` })
        .getOneOrFail();
      Jest.expect(registeredClient.passwordHash).not.toBe('integration-test-password');
      Jest.expect(registeredClient.role).toBe('CLIENTE');

      await request(app.getHttpServer())
        .post('/api/lotes')
        .send({
          medicamentoId: medicine.id,
          codigo: `${testPrefix}-AUTH`,
          cantidad: 1,
          fechaVencimiento: futureDate(10),
          costo: 1,
        })
        .expect(401);

      await request(app.getHttpServer())
        .post('/api/lotes')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          medicamentoId: medicine.id,
          codigo: `${testPrefix}-CLIENT`,
          cantidad: 1,
          fechaVencimiento: futureDate(10),
          costo: 1,
        })
        .expect(403);

      await request(app.getHttpServer())
        .post('/api/lotes')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          medicamentoId: medicine.id,
          codigo: `${testPrefix}-ADMIN`,
          cantidad: 1,
          fechaVencimiento: futureDate(10),
          costo: 1,
        })
        .expect(201);
    });

    Jest.it('rolls back all stock and sale writes when a later item lacks stock', async () => {
      const firstMedicine = await createMedicine(0);
      const secondMedicine = await createMedicine(1);
      const firstLot = await createLot(firstMedicine, 'ROLLBACK', 4);
      const saleCountBefore = await sales.count();

      await request(app.getHttpServer())
        .post('/api/ventas')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          items: [
            { medicamentoId: firstMedicine.id, cantidad: 2, recetaPresentada: false },
            { medicamentoId: secondMedicine.id, cantidad: 1, recetaPresentada: false },
          ],
        })
        .expect(409);

      const persistedLot = await lots.findOneByOrFail({ id: firstLot.id });
      Jest.expect(persistedLot.cantidad).toBe(4);
      Jest.expect(await sales.count()).toBe(saleCountBefore);
    });

    Jest.it('rolls back persisted stock and sale if detail insertion fails', async () => {
      const medicine = await createMedicine(2);
      const lot = await createLot(medicine, 'DB-ROLLBACK', 3);
      const saleCountBefore = await sales.count();
      const constraint = `IT_reject_detail_${Date.now()}`;

      await dataSource.query(
        `ALTER TABLE "detalles_venta" ADD CONSTRAINT "${constraint}" CHECK ("precioUnitario" < 0) NOT VALID`,
      );
      try {
        await request(app.getHttpServer())
          .post('/api/ventas')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ items: [{ medicamentoId: medicine.id, cantidad: 2, recetaPresentada: false }] })
          .expect(500);
      } finally {
        await dataSource.query(`ALTER TABLE "detalles_venta" DROP CONSTRAINT "${constraint}"`);
      }

      const persistedLot = await lots.findOneByOrFail({ id: lot.id });
      Jest.expect(persistedLot.cantidad).toBe(3);
      Jest.expect(await sales.count()).toBe(saleCountBefore);
    });

    Jest.it('prevents concurrent sales from overselling locked PostgreSQL stock', async () => {
      const medicine = await createMedicine(0);
      const firstLot = await createLot(medicine, 'CONCURRENCY-A', 1);
      const secondLot = await createLot(medicine, 'CONCURRENCY-B', 2);
      const saleCountBefore = await sales.count();

      const results = await Promise.all([
        request(app.getHttpServer())
          .post('/api/ventas')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ items: [{ medicamentoId: medicine.id, cantidad: 2, recetaPresentada: false }] }),
        request(app.getHttpServer())
          .post('/api/ventas')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ items: [{ medicamentoId: medicine.id, cantidad: 2, recetaPresentada: false }] }),
      ]);

      Jest.expect(results.map((result) => result.status).sort()).toEqual([201, 409]);
      const persistedLots = await lots.findBy({ id: In([firstLot.id, secondLot.id]) });
      Jest.expect(persistedLots.reduce((sum, lot) => sum + lot.cantidad, 0)).toBe(1);
      Jest.expect(await sales.count()).toBe(saleCountBefore + 1);
    });

    async function createMedicine(index: number): Promise<Medicamento> {
      return medicines.save(
        medicines.create({
          nombre: `${testPrefix}-${index}-${Math.random().toString(36).slice(2, 8)}`,
          precio: '10.00',
          requiereReceta: false,
        }),
      );
    }

    async function createLot(
      medicine: Medicamento,
      suffix: string,
      quantity: number,
      expiryDays = 30,
    ): Promise<Lote> {
      return lots.save(
        lots.create({
          codigo: `${testPrefix}-${suffix}`,
          cantidad: quantity,
          fechaVencimiento: futureDate(expiryDays),
          costo: '1.00',
          medicamento: medicine,
        }),
      );
    }

    function futureDate(days: number): string {
      const date = new Date();
      date.setUTCDate(date.getUTCDate() + days);
      return date.toISOString().slice(0, 10);
    }
});
