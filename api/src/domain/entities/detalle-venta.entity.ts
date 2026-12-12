import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Lote } from './lote.entity';
import { Venta } from './venta.entity';

@Entity('detalles_venta')
export class DetalleVenta {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'integer' })
  cantidad!: number;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  precioUnitario!: string;

  @ManyToOne(() => Venta, (venta) => venta.detalles, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  venta!: Venta;

  @ManyToOne(() => Lote, { nullable: false, onDelete: 'RESTRICT' })
  lote!: Lote;
}
