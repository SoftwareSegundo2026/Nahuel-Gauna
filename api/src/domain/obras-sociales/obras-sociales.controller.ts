import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ObraSocialResponseDto } from './dto/obra-social-response.dto';
import { ObrasSocialesService } from './obras-sociales.service';

@ApiTags('Obras sociales')
@Controller('obras-sociales')
export class ObrasSocialesController {
  constructor(private readonly service: ObrasSocialesService) {}

  @Get()
  @ApiOperation({ summary: 'Lista las obras sociales y sus descuentos' })
  @ApiResponse({ status: 200, type: ObraSocialResponseDto, isArray: true })
  list(): Promise<ObraSocialResponseDto[]> {
    return this.service.list();
  }
}
