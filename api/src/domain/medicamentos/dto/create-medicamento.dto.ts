import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsNumber,
  IsString,
  Length,
  Min,
} from 'class-validator';

export class CreateMedicamentoDto {
  @ApiProperty({ example: 'Paracetamol 500 mg' })
  @IsString()
  @Length(2, 180)
  nombre!: string;

  @ApiProperty({ example: 1200.5, minimum: 0.01 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  precio!: number;

  @ApiProperty({ example: false })
  @IsBoolean()
  requiereReceta!: boolean;

  @ApiProperty({ example: ['Paracetamol'], minItems: 1, maxItems: 2 })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(2)
  @ArrayUnique()
  @IsString({ each: true })
  @Length(2, 120, { each: true })
  principiosActivos!: string[];
}
