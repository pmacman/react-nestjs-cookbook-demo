import { LookupDto } from '@cookbook/data-access/models';
import { Test, TestingModule } from '@nestjs/testing';
import { DifficultiesController } from './difficulties.controller.js';
import { DifficultiesService } from './difficulties.service.js';

describe('DifficultiesController', () => {
  let controller: DifficultiesController;
  const difficultiesService = { findAll: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DifficultiesController],
      providers: [
        { provide: DifficultiesService, useValue: difficultiesService },
      ],
    }).compile();

    controller = module.get<DifficultiesController>(DifficultiesController);
  });

  it('returns difficulties from the service', async () => {
    const difficulties: LookupDto[] = [{ id: 1, name: 'Easy' }];
    difficultiesService.findAll.mockResolvedValue(difficulties);

    await expect(controller.findAll()).resolves.toEqual(difficulties);
    expect(difficultiesService.findAll).toHaveBeenCalledOnce();
  });
});
