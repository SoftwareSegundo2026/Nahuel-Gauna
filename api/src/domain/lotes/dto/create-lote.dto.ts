import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsNumber, IsString, Length, Min } from 'class-validator';

export class CreateLoteDto {
  @ApiProperty({ example: 1, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  medicamentoId!: number;

  @ApiProperty({ example: 'PARA-2027-001' })
  @IsString()
  @Length(1, 80)
  codigo!: string;

  @ApiProperty({ example: 100, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  cantidad!: number;

  @ApiProperty({ example: '2027-12-31', format: 'date' })
  @IsDateString({ strict: true })
  fechaVencimiento!: string;

  @ApiProperty({ example: 450.25, minimum: 0.01 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  costo!: number;
}
