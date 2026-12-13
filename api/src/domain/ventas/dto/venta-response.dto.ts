import { ApiProperty } from '@nestjs/swagger';

export class DetalleVentaResponseDto {
  @ApiProperty()
  loteId!: number;

  @ApiProperty()
  codigoLote!: string;

  @ApiProperty()
  medicamentoId!: number;

  @ApiProperty()
  medicamentoNombre!: string;

  @ApiProperty()
  cantidad!: number;

  @ApiProperty({ example: '1200.00' })
  precioUnitario!: string;
}

export class VentaResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  fecha!: Date;

  @ApiProperty({ example: '2400.00' })
  subtotal!: string;

  @ApiProperty({ example: '15.00', description: 'Porcentaje aplicado' })
  descuentoAplicado!: string;

  @ApiProperty({ example: '2040.00' })
  total!: string;

  @ApiProperty({ nullable: true })
  obraSocialId!: number | null;

  @ApiProperty({ type: [DetalleVentaResponseDto] })
  detalles!: DetalleVentaResponseDto[];
}
