import { LookupDto } from '@cookbook/data-access/models';
import { CuisineRepository } from '@cookbook/data-access/repositories';
import { Test, TestingModule } from '@nestjs/testing';
import { CuisinesService } from './cuisines.service.js';

describe('CuisinesService', () => {
  let service: CuisinesService;
  const cuisineRepository = { findAll: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CuisinesService,
        { provide: CuisineRepository, useValue: cuisineRepository },
      ],
    }).compile();

    service = module.get<CuisinesService>(CuisinesService);
  });

  it('returns all cuisines from the repository', async () => {
    const cuisines: LookupDto[] = [{ id: 1, name: 'Italian' }];
    cuisineRepository.findAll.mockResolvedValue(cuisines);

    await expect(service.findAll()).resolves.toEqual(cuisines);
    expect(cuisineRepository.findAll).toHaveBeenCalledOnce();
  });

  it('propagates repository errors', async () => {
    const error = new Error('Database unavailable');
    cuisineRepository.findAll.mockRejectedValue(error);

    await expect(service.findAll()).rejects.toBe(error);
  });
});
