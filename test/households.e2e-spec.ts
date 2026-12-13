import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';
import request from 'supertest';

interface HouseholdsE2eSpec {
  id: string;
  name: string;
}
// TODO Tests anpassen für authguard
describe('HouseholdsController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('should create a new household', async () => {
    const { id } = (
      await request(app.getHttpServer())
        .post('/households')
        .send({ name: 'Test Household' })
        .expect(201)
    ).body as HouseholdsE2eSpec;

    await request(app.getHttpServer())
      .get(`/households/${id}`)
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
