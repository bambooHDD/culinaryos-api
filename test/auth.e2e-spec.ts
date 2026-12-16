import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { createTestToken } from './auth.helper.js';

describe('Auth (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  const server = () => app.getHttpServer() as App;

  it('GET /health without token → 200 (public)', async () => {
    // /health pings the DB — only works because the Testcontainer is running
    await request(server()).get('/health').expect(200);
  });

  it('GET /auth/me without token → 401', async () => {
    await request(server()).get('/auth/me').expect(401);
  });

  it('GET /auth/me with valid token → 200 and sub from token', async () => {
    const token = await createTestToken({ sub: 'user-123' });

    const res = await request(server())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect((res.body as { sub: string }).sub).toBe('user-123');
  });

  it('wrong issuer → 401', async () => {
    const token = await createTestToken({ issuer: 'https://evil.example' });

    await request(server())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);
  });

  it('wrong audience → 401', async () => {
    // Correctly signed, not expired — only the aud check stops it
    const token = await createTestToken({ audience: 'other-application' });

    await request(server())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);
  });

  it('expired token → 401', async () => {
    const token = await createTestToken({
      expiresAt: Math.floor(Date.now() / 1000) - 60,
    });

    await request(server())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);
  });
});
