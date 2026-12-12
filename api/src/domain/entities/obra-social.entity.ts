import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Venta } from './venta.entity';

@Entity('obras_sociales')
export class ObraSocial {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true, length: 160 })
  nombre!: string;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  descuento!: string;

  @OneToMany(() => Venta, (venta) => venta.obraSocial)
  ventas!: Venta[];
}
