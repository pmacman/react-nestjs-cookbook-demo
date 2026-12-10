import type {
  RecipeDto,
  RecipeSearchOptions,
} from '@cookbook/data-access/models';
import { RecipeRepository } from '@cookbook/data-access/repositories';
import { Test, TestingModule } from '@nestjs/testing';
import { RecipesService } from './recipes.service.js';

describe('RecipesService', () => {
  let service: RecipesService;
  const repository = { findAll: vi.fn(), findById: vi.fn(), search: vi.fn() };
  const recipe: RecipeDto = {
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
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RecipesService,
        { provide: RecipeRepository, useValue: repository },
      ],
    }).compile();

    service = module.get<RecipesService>(RecipesService);
  });

  it('returns recipes from the repository', async () => {
    const recipes = [recipe];
    repository.findAll.mockResolvedValue([{ ...recipe }]);

    await expect(service.findAll()).resolves.toEqual(recipes);
    expect(repository.findAll).toHaveBeenCalledOnce();
  });

  it('passes search options to the repository', async () => {
    const options: RecipeSearchOptions = { name: 'pizza', limit: 1 };
    const result = {
      count: 1,
      page: 1,
      results: [recipe],
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
    };
    repository.search.mockResolvedValue(result);

    await expect(service.search(options)).resolves.toEqual(result);
    expect(repository.search).toHaveBeenCalledWith(options);
  });

  it('returns recipe details without internal fields', async () => {
    const detail = {
      ...recipe,
      ingredients: ['Cheese'],
      instructions: ['Bake'],
    };
    repository.findById.mockResolvedValue({ ...detail });

    await expect(service.findById(1)).resolves.toEqual(detail);
    expect(repository.findById).toHaveBeenCalledWith(1);
  });

  it('throws when the recipe is not found', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.findById(42)).rejects.toMatchObject({ status: 404 });
    expect(repository.findById).toHaveBeenCalledWith(42);
  });

  it('propagates repository errors', async () => {
    const error = new Error('Database unavailable');
    repository.search.mockRejectedValue(error);

    await expect(service.search({})).rejects.toBe(error);
  });
});
