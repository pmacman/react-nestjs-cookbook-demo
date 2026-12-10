import { RecipeSearchOptions } from '@cookbook/data-access/models';
import { Test, TestingModule } from '@nestjs/testing';
import { RecipesController } from './recipes.controller.js';
import { RecipesService } from './recipes.service.js';

describe('RecipesController', () => {
  let controller: RecipesController;
  const service = { findAll: vi.fn(), findById: vi.fn(), search: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RecipesController],
      providers: [{ provide: RecipesService, useValue: service }],
    }).compile();

    controller = module.get<RecipesController>(RecipesController);
  });

  it('returns all recipes from the service', async () => {
    const recipes = [{ id: 1, name: 'Pizza' }];
    service.findAll.mockResolvedValue(recipes);
    await expect(controller.findAll()).resolves.toEqual(recipes);
    expect(service.findAll).toHaveBeenCalledOnce();
  });

  it('returns a recipe by id from the service', async () => {
    const recipe = { id: 1, name: 'Pizza' };
    service.findById.mockResolvedValue(recipe);
    await expect(controller.findById(1)).resolves.toEqual(recipe);
    expect(service.findById).toHaveBeenCalledWith(1);
  });

  it('returns search results from the service', async () => {
    const options: RecipeSearchOptions = {
      name: 'Pizza',
      offset: 0,
      limit: 20,
    };
    const recipes = [
      { id: 1, name: 'Pizza' },
      { id: 2, name: 'Pasta' },
    ];
    service.search.mockResolvedValue(recipes);
    await expect(controller.search(options)).resolves.toEqual(recipes);
    expect(service.search).toHaveBeenCalledWith(options);
  });
});
