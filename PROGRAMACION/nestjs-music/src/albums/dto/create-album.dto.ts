import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreateAlbumDto {
	@ApiProperty({ maxLength: 160 })
	@IsString()
	@MinLength(1)
	@MaxLength(160)
	title!: string;

	@ApiProperty({ minimum: 1 })
	@IsInt()
	@Min(1)
	artistId!: number;
}
