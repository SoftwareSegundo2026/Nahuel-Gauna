import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DetalleVenta } from './detalle-venta.entity';
import { ObraSocial } from './obra-social.entity';

@Entity('ventas')
export class Venta {
  @PrimaryGeneratedColumn()
  id!: number;

  @CreateDateColumn({ type: 'timestamptz' })
  fecha!: Date;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  subtotal!: string;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  descuentoAplicado!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  total!: string;

  @ManyToOne(() => ObraSocial, (obraSocial) => obraSocial.ventas, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  obraSocial!: ObraSocial | null;

  @OneToMany(() => DetalleVenta, (detalle) => detalle.venta, { cascade: ['insert'] })
  detalles!: DetalleVenta[];
}
