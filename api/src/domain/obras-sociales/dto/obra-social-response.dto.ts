import { ApiProperty } from '@nestjs/swagger';

export class ObraSocialResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty({ example: 'Salud Integral' })
  nombre!: string;

  @ApiProperty({ example: '15.00', description: 'Descuento porcentual aplicado al subtotal' })
  descuento!: string;
}
