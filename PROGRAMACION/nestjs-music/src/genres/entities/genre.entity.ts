import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class GenreEntity {
  @ApiProperty()
  @Expose()
  id!: number;

  @ApiProperty({ nullable: true })
  @Expose()
  name!: string | null;
}
