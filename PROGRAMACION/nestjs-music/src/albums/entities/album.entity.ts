import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class AlbumEntity {
	@ApiProperty()
	@Expose()
	id!: number;

	@ApiProperty()
	@Expose()
	title!: string;

	@ApiProperty()
	@Expose()
	artistId!: number;

	@ApiProperty({ nullable: true })
	@Expose()
	artistName!: string | null;
}
export class Album {}
