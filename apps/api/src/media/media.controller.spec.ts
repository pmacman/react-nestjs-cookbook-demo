import { StreamableFile } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MediaController } from './media.controller.js';
import { MediaService } from './media.service.js';

describe('MediaController', () => {
  let controller: MediaController;
  const mediaService = {
    findMetadataById: vi.fn(),
    findContentById: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MediaController],
      providers: [{ provide: MediaService, useValue: mediaService }],
    }).compile();

    controller = module.get<MediaController>(MediaController);
  });

  it('returns media metadata from the service', async () => {
    const metadata = { id: 1, fileName: 'photo.png' };
    mediaService.findMetadataById.mockResolvedValue(metadata);

    await expect(controller.findMetadataById(1)).resolves.toEqual(metadata);
    expect(mediaService.findMetadataById).toHaveBeenCalledWith(1);
  });

  it('wraps media content as a streamable file', async () => {
    const media = { data: Buffer.from('image'), mimeType: 'image/png' };
    mediaService.findContentById.mockResolvedValue(media);

    const result = await controller.findContentById(1);

    expect(result).toBeInstanceOf(StreamableFile);
    expect(mediaService.findContentById).toHaveBeenCalledWith(1);
  });
});
