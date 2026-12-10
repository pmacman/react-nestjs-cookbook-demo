import { MediaRepository } from '@cookbook/data-access/repositories';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class MediaService {
  constructor(
    @Inject(MediaRepository) private readonly mediaRepository: MediaRepository,
  ) {}

  async findMetadataById(id: number) {
    const media = await this.mediaRepository.findMetadataById(id);
    if (!media) {
      throw new NotFoundException(`Media with id ${id} not found`);
    }
    return media;
  }

  async findContentById(id: number) {
    const media = await this.mediaRepository.findContentById(id);
    if (!media) {
      throw new NotFoundException(`Media with id ${id} not found`);
    }
    return media;
  }
}
