import { LookupDto } from '@cookbook/data-access/models';
import { Test, TestingModule } from '@nestjs/testing';
import { TagsController } from './tags.controller.js';
import { TagsService } from './tags.service.js';

describe('TagsController', () => {
  let controller: TagsController;
  const tagsService = { findAll: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TagsController],
      providers: [{ provide: TagsService, useValue: tagsService }],
    }).compile();

    controller = module.get<TagsController>(TagsController);
  });

  it('returns tags from the service', async () => {
    const tags: LookupDto[] = [{ id: 1, name: 'Vegan' }];
    tagsService.findAll.mockResolvedValue(tags);

    await expect(controller.findAll()).resolves.toEqual(tags);
    expect(tagsService.findAll).toHaveBeenCalledOnce();
  });
});
