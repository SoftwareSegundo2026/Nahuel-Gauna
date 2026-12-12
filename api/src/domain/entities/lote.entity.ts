import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Medicamento } from './medicamento.entity';

@Entity('lotes')
export class Lote {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true, length: 80 })
  codigo!: string;

  @Column({ type: 'integer' })
  cantidad!: number;

  @Column({ type: 'date' })
  fechaVencimiento!: string;

  @Column({ type: 'numeric', precision: 10, scale: 2, select: false })
  costo!: string;

  @ManyToOne(() => Medicamento, (medicamento) => medicamento.lotes, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  medicamento!: Medicamento;
}
