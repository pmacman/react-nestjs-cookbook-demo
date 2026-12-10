import { Test, TestingModule } from '@nestjs/testing';
import { RecipeLookupsDto } from '../../../../data-access/dist/models/recipe-lookup.dto.js';
import { LookupsController } from './lookups.controller.js';
import { LookupsService } from './lookups.service.js';

describe('LookupsController', () => {
  let controller: LookupsController;
  const lookupsService = { getLookups: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LookupsController],
      providers: [{ provide: LookupsService, useValue: lookupsService }],
    }).compile();

    controller = module.get<LookupsController>(LookupsController);
  });

  it('returns lookups from the service', async () => {
    const lookups: RecipeLookupsDto = {
      cuisines: [{ id: 1, name: 'Italian' }],
      difficulties: [{ id: 1, name: 'Easy' }],
      mealTypes: [{ id: 1, name: 'Breakfast' }],
    };

    lookupsService.getLookups.mockResolvedValue(lookups);

    await expect(controller.findAll()).resolves.toEqual(lookups);
    expect(lookupsService.getLookups).toHaveBeenCalledOnce();
  });
});
