import { LookupDto } from '@cookbook/data-access/models';
import { MealTypeRepository } from '@cookbook/data-access/repositories';
import { Test, TestingModule } from '@nestjs/testing';
import { MealTypesService } from './meal-types.service.js';

describe('MealTypesService', () => {
  let service: MealTypesService;
  const mealTypeRepository = { findAll: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MealTypesService,
        { provide: MealTypeRepository, useValue: mealTypeRepository },
      ],
    }).compile();

    service = module.get<MealTypesService>(MealTypesService);
  });

  it('returns all meal types from the repository', async () => {
    const mealTypes: LookupDto[] = [{ id: 1, name: 'Breakfast' }];
    mealTypeRepository.findAll.mockResolvedValue(mealTypes);

    await expect(service.findAll()).resolves.toEqual(mealTypes);
    expect(mealTypeRepository.findAll).toHaveBeenCalledOnce();
  });

  it('propagates repository errors', async () => {
    const error = new Error('Database unavailable');
    mealTypeRepository.findAll.mockRejectedValue(error);

    await expect(service.findAll()).rejects.toBe(error);
  });
});
