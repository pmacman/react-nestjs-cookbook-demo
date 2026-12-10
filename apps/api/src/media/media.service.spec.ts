import { MediaRepository } from '@cookbook/data-access/repositories';
import { Test, TestingModule } from '@nestjs/testing';
import { MediaService } from './media.service.js';

describe('MediaService', () => {
  let service: MediaService;
  const mediaRepository = {
    findMetadataById: vi.fn(),
    findContentById: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MediaService,
        { provide: MediaRepository, useValue: mediaRepository },
      ],
    }).compile();

    service = module.get<MediaService>(MediaService);
  });

  it('returns metadata from the repository', async () => {
    const metadata = { id: 1, fileName: 'photo.png' };
    mediaRepository.findMetadataById.mockResolvedValue(metadata);

    await expect(service.findMetadataById(1)).resolves.toEqual(metadata);
    expect(mediaRepository.findMetadataById).toHaveBeenCalledWith(1);
  });

  it('returns content from the repository', async () => {
    const content = { data: Buffer.from('image'), mimeType: 'image/png' };
    mediaRepository.findContentById.mockResolvedValue(content);

    await expect(service.findContentById(1)).resolves.toEqual(content);
    expect(mediaRepository.findContentById).toHaveBeenCalledWith(1);
  });

  it.each(['findMetadataById', 'findContentById'] as const)(
    'throws when %s returns no media',
    async (method) => {
      mediaRepository[method].mockResolvedValue(null);

      await expect(service[method](1)).rejects.toThrow(
        'Media with id 1 not found',
      );
    },
  );
});
