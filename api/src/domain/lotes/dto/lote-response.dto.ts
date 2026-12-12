import { ApiProperty } from '@nestjs/swagger';

export class LoteResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  medicamentoId!: number;

  @ApiProperty()
  codigo!: string;

  @ApiProperty()
  cantidad!: number;

  @ApiProperty({ format: 'date' })
  fechaVencimiento!: string;
}
