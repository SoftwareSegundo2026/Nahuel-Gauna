import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class TrackEntity {
  @ApiProperty()
  @Expose()
  id!: number;

  @ApiProperty()
  @Expose()
  name!: string;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  albumId!: number | null;

  @ApiProperty()
  @Expose()
  mediaTypeId!: number;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  genreId!: number | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  composer!: string | null;

  @ApiProperty()
  @Expose()
  milliseconds!: number;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  bytes!: number | null;

  @ApiProperty()
  @Expose()
  unitPrice!: number;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  albumTitle!: string | null;

  @ApiPropertyOptional({ nullable: true })
  @Expose()
  genreName!: string | null;

  @ApiProperty({ nullable: true })
  @Expose()
  mediaTypeName!: string | null;
}
