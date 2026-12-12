import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';

describe('Authentication routes (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const authService = {
      register: jest.fn().mockResolvedValue({ accessToken: 'client-token' }),
      login: jest.fn().mockResolvedValue({ accessToken: 'login-token' }),
    };
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers a client and returns a JWT', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email: 'client@example.com', password: 'correct-horse-battery' })
      .expect(201)
      .expect({ accessToken: 'client-token' });
  });

  it('logs in and returns a JWT', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'client@example.com', password: 'correct-horse-battery' })
      .expect(201)
      .expect({ accessToken: 'login-token' });
  });
});
