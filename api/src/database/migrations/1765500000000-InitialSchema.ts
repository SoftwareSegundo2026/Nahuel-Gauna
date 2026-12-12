import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1765500000000 implements MigrationInterface {
  name = 'InitialSchema1765500000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TYPE "usuarios_role_enum" AS ENUM ('ADMIN', 'CLIENTE')`);
    await queryRunner.query(`CREATE TABLE "usuarios" (
      "id" SERIAL NOT NULL,
      "email" character varying(180) NOT NULL,
      "password_hash" character varying NOT NULL,
      "role" "usuarios_role_enum" NOT NULL DEFAULT 'CLIENTE',
      CONSTRAINT "UQ_usuarios_email" UNIQUE ("email"),
      CONSTRAINT "PK_usuarios_id" PRIMARY KEY ("id")
    )`);
    await queryRunner.query(`CREATE TABLE "principios_activos" (
      "id" SERIAL NOT NULL,
      "nombre" character varying(120) NOT NULL,
      CONSTRAINT "UQ_principios_activos_nombre" UNIQUE ("nombre"),
      CONSTRAINT "PK_principios_activos_id" PRIMARY KEY ("id")
    )`);
    await queryRunner.query(`CREATE TABLE "medicamentos" (
      "id" SERIAL NOT NULL,
      "nombre" character varying(180) NOT NULL,
      "precio" numeric(10,2) NOT NULL,
      "requiereReceta" boolean NOT NULL DEFAULT false,
      CONSTRAINT "PK_medicamentos_id" PRIMARY KEY ("id")
    )`);
    await queryRunner.query(`CREATE TABLE "medicamentos_principios_activos" (
      "medicamento_id" integer NOT NULL,
      "principio_activo_id" integer NOT NULL,
      CONSTRAINT "PK_medicamento_principio" PRIMARY KEY ("medicamento_id", "principio_activo_id")
    )`);
    await queryRunner.query(`CREATE INDEX "IDX_medicamento_principio_medicamento" ON "medicamentos_principios_activos" ("medicamento_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_medicamento_principio_principio" ON "medicamentos_principios_activos" ("principio_activo_id")`);
    await queryRunner.query(`CREATE TABLE "lotes" (
      "id" SERIAL NOT NULL,
      "codigo" character varying(80) NOT NULL,
      "cantidad" integer NOT NULL,
      "fechaVencimiento" date NOT NULL,
      "costo" numeric(10,2) NOT NULL,
      "medicamentoId" integer NOT NULL,
      CONSTRAINT "UQ_lotes_codigo" UNIQUE ("codigo"),
      CONSTRAINT "PK_lotes_id" PRIMARY KEY ("id")
    )`);
    await queryRunner.query(`CREATE TABLE "obras_sociales" (
      "id" SERIAL NOT NULL,
      "nombre" character varying(160) NOT NULL,
      "descuento" numeric(5,2) NOT NULL,
      CONSTRAINT "UQ_obras_sociales_nombre" UNIQUE ("nombre"),
      CONSTRAINT "PK_obras_sociales_id" PRIMARY KEY ("id")
    )`);
    await queryRunner.query(`CREATE TABLE "ventas" (
      "id" SERIAL NOT NULL,
      "fecha" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "subtotal" numeric(12,2) NOT NULL,
      "descuentoAplicado" numeric(5,2) NOT NULL DEFAULT 0,
      "total" numeric(12,2) NOT NULL,
      "obraSocialId" integer,
      CONSTRAINT "PK_ventas_id" PRIMARY KEY ("id")
    )`);
    await queryRunner.query(`CREATE TABLE "detalles_venta" (
      "id" SERIAL NOT NULL,
      "cantidad" integer NOT NULL,
      "precioUnitario" numeric(10,2) NOT NULL,
      "ventaId" integer NOT NULL,
      "loteId" integer NOT NULL,
      CONSTRAINT "PK_detalles_venta_id" PRIMARY KEY ("id")
    )`);
    await queryRunner.query(`ALTER TABLE "medicamentos_principios_activos" ADD CONSTRAINT "FK_mpa_medicamento" FOREIGN KEY ("medicamento_id") REFERENCES "medicamentos"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "medicamentos_principios_activos" ADD CONSTRAINT "FK_mpa_principio" FOREIGN KEY ("principio_activo_id") REFERENCES "principios_activos"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "lotes" ADD CONSTRAINT "FK_lotes_medicamento" FOREIGN KEY ("medicamentoId") REFERENCES "medicamentos"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "ventas" ADD CONSTRAINT "FK_ventas_obra_social" FOREIGN KEY ("obraSocialId") REFERENCES "obras_sociales"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "detalles_venta" ADD CONSTRAINT "FK_detalles_venta_venta" FOREIGN KEY ("ventaId") REFERENCES "ventas"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "detalles_venta" ADD CONSTRAINT "FK_detalles_venta_lote" FOREIGN KEY ("loteId") REFERENCES "lotes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "detalles_venta" DROP CONSTRAINT "FK_detalles_venta_lote"`);
    await queryRunner.query(`ALTER TABLE "detalles_venta" DROP CONSTRAINT "FK_detalles_venta_venta"`);
    await queryRunner.query(`ALTER TABLE "ventas" DROP CONSTRAINT "FK_ventas_obra_social"`);
    await queryRunner.query(`ALTER TABLE "lotes" DROP CONSTRAINT "FK_lotes_medicamento"`);
    await queryRunner.query(`ALTER TABLE "medicamentos_principios_activos" DROP CONSTRAINT "FK_mpa_principio"`);
    await queryRunner.query(`ALTER TABLE "medicamentos_principios_activos" DROP CONSTRAINT "FK_mpa_medicamento"`);
    await queryRunner.query(`DROP TABLE "detalles_venta"`);
    await queryRunner.query(`DROP TABLE "ventas"`);
    await queryRunner.query(`DROP TABLE "obras_sociales"`);
    await queryRunner.query(`DROP TABLE "lotes"`);
    await queryRunner.query(`DROP INDEX "IDX_medicamento_principio_principio"`);
    await queryRunner.query(`DROP INDEX "IDX_medicamento_principio_medicamento"`);
    await queryRunner.query(`DROP TABLE "medicamentos_principios_activos"`);
    await queryRunner.query(`DROP TABLE "medicamentos"`);
    await queryRunner.query(`DROP TABLE "principios_activos"`);
    await queryRunner.query(`DROP TABLE "usuarios"`);
    await queryRunner.query(`DROP TYPE "usuarios_role_enum"`);
  }
}
