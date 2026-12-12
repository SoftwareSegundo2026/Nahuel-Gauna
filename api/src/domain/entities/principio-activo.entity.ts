import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Medicamento } from './medicamento.entity';

@Entity('principios_activos')
export class PrincipioActivo {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true, length: 120 })
  nombre!: string;

  @ManyToMany(() => Medicamento, (medicamento) => medicamento.principiosActivos)
  medicamentos!: Medicamento[];
}
