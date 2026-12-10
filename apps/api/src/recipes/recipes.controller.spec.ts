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
    const recipes = [{ id: 1, name: 'Pizza', limit: 10 }];
    service.search.mockResolvedValue(recipes);
    await expect(controller.search({})).resolves.toEqual(recipes);
    expect(service.search).toHaveBeenCalledWith({});
  });
});
