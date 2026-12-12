import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Usuario, UserRole } from '../domain/entities/usuario.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly users: Repository<Usuario>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(input: RegisterDto): Promise<{ accessToken: string }> {
    const existing = await this.users.findOne({ where: { email: input.email } });
    if (existing) throw new ConflictException('El email ya está registrado');

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await this.users.save(
      this.users.create({ email: input.email.toLowerCase(), passwordHash, role: UserRole.CLIENTE }),
    );
    return this.createToken(user);
  }

  async login(input: LoginDto): Promise<{ accessToken: string }> {
    const user = await this.users
      .createQueryBuilder('usuario')
      .addSelect('usuario.passwordHash')
      .where('LOWER(usuario.email) = LOWER(:email)', { email: input.email })
      .getOne();
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }
    return this.createToken(user);
  }

  private async createToken(user: Usuario): Promise<{ accessToken: string }> {
    const expiresIn = Number(this.config.get<string>('JWT_EXPIRES_IN_SECONDS') ?? 3600);
    const accessToken = await this.jwt.signAsync(
      { sub: user.id, role: user.role },
      { expiresIn },
    );
    return { accessToken };
  }
}
