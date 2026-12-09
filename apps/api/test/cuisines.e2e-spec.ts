import { CuisineRepository } from '@cookbook/data-access';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { CuisinesModule } from '../src/cuisines/cuisines.module.js';

describe('Cuisines (e2e)', () => {
  let app: INestApplication<App>;
  const cuisineRepository = { findAll: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleFixture = await Test.createTestingModule({
      imports: [CuisinesModule],
    })
      .overrideProvider(CuisineRepository)
      .useValue(cuisineRepository)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  it('/api/cuisines (GET)', async () => {
    const cuisines = [
      { id: 1, name: 'Italian' },
      { id: 2, name: 'Japanese' },
    ];
    cuisineRepository.findAll.mockResolvedValue([
      { ...cuisines[0], internal: 'hidden' },
      cuisines[1],
    ]);

    await request(app.getHttpServer())
      .get('/api/cuisines')
      .expect(200)
      .expect(cuisines);
    expect(cuisineRepository.findAll).toHaveBeenCalledOnce();
  });

  afterEach(async () => {
    await app.close();
  });
});
