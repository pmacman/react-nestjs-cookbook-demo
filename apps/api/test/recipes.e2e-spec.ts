import { RecipeRepository } from '@cookbook/data-access/repositories';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { RecipesModule } from '../src/recipes/recipes.module.js';

describe('Recipes (e2e)', () => {
  let app: INestApplication<App>;
  const repository = { findAll: vi.fn(), findById: vi.fn(), search: vi.fn() };
  const recipe = {
    id: 1,
    name: 'Pizza',
    prepTimeMinutes: 10,
    cookTimeMinutes: 20,
    servings: 2,
    difficulty: 'Easy',
    cuisine: 'Italian',
    mealTypes: ['Dinner'],
    caloriesPerServing: 500,
    imageId: null,
    rating: 4.5,
    reviewCount: 3,
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleFixture = await Test.createTestingModule({
      imports: [RecipesModule],
    })
      .overrideProvider(RecipeRepository)
      .useValue(repository)
      .compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns all recipes', async () => {
    const recipes = [recipe];
    repository.findAll.mockResolvedValue([{ ...recipe, internal: 'hidden' }]);

    await request(app.getHttpServer())
      .get('/api/recipes')
      .expect(200)
      .expect(recipes);
    expect(repository.findAll).toHaveBeenCalledOnce();
  });

  it('returns recipe details by id', async () => {
    const detail = {
      ...recipe,
      ingredients: ['Cheese'],
      instructions: ['Bake'],
    };
    repository.findById.mockResolvedValue({ ...detail, internal: 'hidden' });

    await request(app.getHttpServer())
      .get('/api/recipes/1')
      .expect(200)
      .expect(detail);
    expect(repository.findById).toHaveBeenCalledWith(1);
  });

  it('returns 404 for a missing recipe', async () => {
    repository.findById.mockResolvedValue(null);
    await request(app.getHttpServer()).get('/api/recipes/42').expect(404);
    expect(repository.findById).toHaveBeenCalledWith(42);
  });

  it.each(['abc', '1.5'])('rejects invalid recipe id %s', async (id) => {
    await request(app.getHttpServer()).get(`/api/recipes/${id}`).expect(400);
    expect(repository.findById).not.toHaveBeenCalled();
  });

  it('parses all search options and returns matching recipes', async () => {
    const result = {
      count: 1,
      page: 1,
      results: [recipe],
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
    };
    repository.search.mockResolvedValue(result);

    await request(app.getHttpServer())
      .get(
        '/api/recipes/search?difficultyId=1&cuisineId=2&mealTypeIds=3&mealTypeIds=4&minRating=4.5&name=pizza&ingredients=cheese&offset=0&limit=1',
      )
      .expect(200)
      .expect(result);
    expect(repository.search).toHaveBeenCalledWith({
      difficultyId: 1,
      cuisineId: 2,
      mealTypeIds: [3, 4],
      minRating: 4.5,
      name: 'pizza',
      ingredients: 'cheese',
      offset: 0,
      limit: 1,
    });
  });

  it('supports a single meal type and a zero limit', async () => {
    const result = {
      count: 1,
      page: 1,
      results: [],
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
    };
    repository.search.mockResolvedValue(result);

    await request(app.getHttpServer())
      .get('/api/recipes/search?mealTypeIds=3&limit=0')
      .expect(200)
      .expect(result);
    expect(repository.search).toHaveBeenCalledWith(
      expect.objectContaining({
        mealTypeIds: [3],
        limit: 0,
      }),
    );
  });

  it('supports searches without filters', async () => {
    const result = {
      count: 1,
      page: 1,
      results: [recipe],
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
    };
    repository.search.mockResolvedValue(result);
    await request(app.getHttpServer())
      .get('/api/recipes/search')
      .expect(200)
      .expect(result);
    expect(repository.search).toHaveBeenCalledWith({ offset: 0, limit: 20 });
  });

  it.each([
    'offset=-1',
    'limit=1.5',
    'limit=9007199254740992',
    'difficultyId=abc',
    'cuisineId=',
    'mealTypeIds=1&mealTypeIds=bad',
    'minRating=NaN',
    'name=one&name=two',
  ])('rejects invalid search parameter %s', async (query) => {
    await request(app.getHttpServer())
      .get(`/api/recipes/search?${query}`)
      .expect(400);
    expect(repository.search).not.toHaveBeenCalled();
  });
});
