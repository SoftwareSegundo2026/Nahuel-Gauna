import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Lote } from './lote.entity';
import { PrincipioActivo } from './principio-activo.entity';

@Entity('medicamentos')
export class Medicamento {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 180 })
  nombre!: string;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  precio!: string;

  @Column({ default: false })
  requiereReceta!: boolean;

  @ManyToMany(() => PrincipioActivo, (principio) => principio.medicamentos, {
    cascade: ['insert'],
  })
  @JoinTable({
    name: 'medicamentos_principios_activos',
    joinColumn: { name: 'medicamento_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'principio_activo_id', referencedColumnName: 'id' },
  })
  principiosActivos!: PrincipioActivo[];

  @OneToMany(() => Lote, (lote) => lote.medicamento)
  lotes!: Lote[];
}
