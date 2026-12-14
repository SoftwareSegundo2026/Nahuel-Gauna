import { MigrationInterface, QueryRunner } from 'typeorm';

export class DiscountRange1765700000000 implements MigrationInterface {
  name = 'DiscountRange1765700000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "obras_sociales"
      ADD CONSTRAINT "CHK_obras_sociales_descuento_range"
      CHECK ("descuento" >= 0 AND "descuento" <= 100)
    `);
    await queryRunner.query(`
      ALTER TABLE "ventas"
      ADD CONSTRAINT "CHK_ventas_descuento_aplicado_range"
      CHECK ("descuentoAplicado" >= 0 AND "descuentoAplicado" <= 100)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "ventas" DROP CONSTRAINT "CHK_ventas_descuento_aplicado_range"`,
    );
    await queryRunner.query(
      `ALTER TABLE "obras_sociales" DROP CONSTRAINT "CHK_obras_sociales_descuento_range"`,
    );
  }
}
