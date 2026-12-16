import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';
import request from 'supertest';
import { createTestToken } from './auth.helper.js';

interface HouseholdsE2eSpec {
  id: string;
  name: string;
}
describe('HouseholdsController (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    token = await createTestToken();
  });

  it('should create a new household', async () => {
    const { id } = (
      await request(app.getHttpServer())
        .post('/households')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Test Household' })
        .expect(201)
    ).body as HouseholdsE2eSpec;

    await request(app.getHttpServer())
      .get(`/households/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        const body = res.body as HouseholdsE2eSpec;
        expect(body).toHaveProperty('id');
        expect(body.name).toBe('Test Household');
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
