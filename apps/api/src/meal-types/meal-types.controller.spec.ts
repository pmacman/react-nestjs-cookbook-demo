import { LookupDto } from '@cookbook/data-access/models';
import { Test, TestingModule } from '@nestjs/testing';
import { MealTypesController } from './meal-types.controller.js';
import { MealTypesService } from './meal-types.service.js';

describe('MealTypesController', () => {
  let controller: MealTypesController;
  const mealTypesService = { findAll: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MealTypesController],
      providers: [{ provide: MealTypesService, useValue: mealTypesService }],
    }).compile();

    controller = module.get<MealTypesController>(MealTypesController);
  });

  it('returns meal types from the service', async () => {
    const mealTypes: LookupDto[] = [{ id: 1, name: 'Breakfast' }];
    mealTypesService.findAll.mockResolvedValue(mealTypes);

    await expect(controller.findAll()).resolves.toEqual(mealTypes);
    expect(mealTypesService.findAll).toHaveBeenCalledOnce();
  });
});
