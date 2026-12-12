import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Registra un cliente' })
  register(@Body() input: RegisterDto): Promise<{ accessToken: string }> {
    return this.authService.register(input);
  }

  @Post('login')
  @ApiOperation({ summary: 'Inicia sesión' })
  login(@Body() input: LoginDto): Promise<{ accessToken: string }> {
    return this.authService.login(input);
  }
}
