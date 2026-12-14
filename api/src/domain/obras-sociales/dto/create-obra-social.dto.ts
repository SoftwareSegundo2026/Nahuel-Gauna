import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsString, Length, Max, Min } from 'class-validator';

export class CreateObraSocialDto {
  @ApiProperty({ example: 'Salud Integral', maxLength: 160 })
  @IsString()
  @Length(1, 160)
  nombre!: string;

  @ApiProperty({ example: 15, minimum: 0, maximum: 100, description: 'Descuento porcentual' })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  descuento!: number;
}