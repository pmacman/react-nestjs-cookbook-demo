import { LookupDto } from '@cookbook/data-access/models';
import { TagRepository } from '@cookbook/data-access/repositories';
import { Test, TestingModule } from '@nestjs/testing';
import { TagsService } from './tags.service.js';

describe('TagsService', () => {
  let service: TagsService;
  const tagRepository = { findAll: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TagsService,
        { provide: TagRepository, useValue: tagRepository },
      ],
    }).compile();

    service = module.get<TagsService>(TagsService);
  });

  it('returns all tags from the repository', async () => {
    const tags: LookupDto[] = [{ id: 1, name: 'Vegan' }];
    tagRepository.findAll.mockResolvedValue(tags);

    await expect(service.findAll()).resolves.toEqual(tags);
    expect(tagRepository.findAll).toHaveBeenCalledOnce();
  });

  it('propagates repository errors', async () => {
    const error = new Error('Database unavailable');
    tagRepository.findAll.mockRejectedValue(error);

    await expect(service.findAll()).rejects.toBe(error);
  });
});
