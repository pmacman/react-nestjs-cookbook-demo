import { LookupDto } from '@cookbook/data-access/models';
import { DifficultyRepository } from '@cookbook/data-access/repositories';
import { Test, TestingModule } from '@nestjs/testing';
import { DifficultiesService } from './difficulties.service.js';

describe('DifficultiesService', () => {
  let service: DifficultiesService;
  const difficultyRepository = { findAll: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DifficultiesService,
        { provide: DifficultyRepository, useValue: difficultyRepository },
      ],
    }).compile();

    service = module.get<DifficultiesService>(DifficultiesService);
  });

  it('returns all difficulties from the repository', async () => {
    const difficulties: LookupDto[] = [{ id: 1, name: 'Easy' }];
    difficultyRepository.findAll.mockResolvedValue(difficulties);

    await expect(service.findAll()).resolves.toEqual(difficulties);
    expect(difficultyRepository.findAll).toHaveBeenCalledOnce();
  });

  it('propagates repository errors', async () => {
    const error = new Error('Database unavailable');
    difficultyRepository.findAll.mockRejectedValue(error);

    await expect(service.findAll()).rejects.toBe(error);
  });
});
