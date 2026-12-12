import { ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DeepPartial } from 'typeorm';
import { Usuario, UserRole } from '../domain/entities/usuario.entity';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  const users = {
    findOne: jest.fn(),
    create: jest.fn((input: DeepPartial<Usuario>) => Object.assign(new Usuario(), input)),
    save: jest.fn(),
  };
  const jwt = { signAsync: jest.fn().mockResolvedValue('signed-token') };
  const config = { get: jest.fn().mockReturnValue('3600') };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(Usuario), useValue: users },
        { provide: JwtService, useValue: jwt },
        { provide: ConfigService, useValue: config },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  it('registers new accounts as CLIENTE with a hashed password', async () => {
    users.findOne.mockResolvedValue(null);
    users.save.mockImplementation(async (user: Usuario) => ({
      ...user,
      id: 12,
    }));

    const result = await service.register({
      email: 'Cliente@Example.com',
      password: 'correct-horse-battery',
    });

    expect(users.save.mock.calls[0]?.[0]).toMatchObject({
      email: 'cliente@example.com',
      role: UserRole.CLIENTE,
    });
    expect(users.save.mock.calls[0]?.[0]?.passwordHash).not.toBe('correct-horse-battery');
    expect(result).toEqual({ accessToken: 'signed-token' });
  });

  it('rejects duplicate email registration', async () => {
    users.findOne.mockResolvedValue(Object.assign(new Usuario(), { id: 1 }));

    await expect(
      service.register({ email: 'exists@example.com', password: 'correct-horse-battery' }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(users.save).not.toHaveBeenCalled();
  });
});
