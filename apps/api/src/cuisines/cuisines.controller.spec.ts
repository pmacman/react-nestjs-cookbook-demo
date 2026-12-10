import { LookupDto } from '@cookbook/data-access/models';
import { Test, TestingModule } from '@nestjs/testing';
import { CuisinesController } from './cuisines.controller.js';
import { CuisinesService } from './cuisines.service.js';

describe('CuisinesController', () => {
  let controller: CuisinesController;
  const cuisinesService = { findAll: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CuisinesController],
      providers: [{ provide: CuisinesService, useValue: cuisinesService }],
    }).compile();

    controller = module.get<CuisinesController>(CuisinesController);
  });

  it('returns cuisines from the service', async () => {
    const cuisines: LookupDto[] = [{ id: 1, name: 'Italian' }];
    cuisinesService.findAll.mockResolvedValue(cuisines);

    await expect(controller.findAll()).resolves.toEqual(cuisines);
    expect(cuisinesService.findAll).toHaveBeenCalledOnce();
  });
});
