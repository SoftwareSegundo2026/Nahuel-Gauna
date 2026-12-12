import { ApiProperty } from '@nestjs/swagger';

export class LoteSummaryDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  codigo!: string;

  @ApiProperty()
  cantidad!: number;

  @ApiProperty({ format: 'date' })
  fechaVencimiento!: string;
}

export class MedicamentoResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  nombre!: string;

  @ApiProperty({ example: '1200.00' })
  precio!: string;

  @ApiProperty()
  requiereReceta!: boolean;

  @ApiProperty({ type: [String] })
  principiosActivos!: string[];

  @ApiProperty({ type: [LoteSummaryDto] })
  lotes!: LoteSummaryDto[];
}

export class MedicamentosPageDto {
  @ApiProperty({ type: [MedicamentoResponseDto] })
  items!: MedicamentoResponseDto[];

  @ApiProperty()
  total!: number;

  @ApiProperty()
  page!: number;

  @ApiProperty()
  limit!: number;
}
