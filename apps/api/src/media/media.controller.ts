import {
  Controller,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  StreamableFile,
} from '@nestjs/common';
import { MediaService } from './media.service.js';

@Controller('media')
export class MediaController {
  constructor(
    @Inject(MediaService) private readonly mediaService: MediaService,
  ) {}
  @Get(':id')
  findMetadataById(@Param('id', ParseIntPipe) id: number) {
    return this.mediaService.findMetadataById(id);
  }

  @Get(':id/content')
  async findContentById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<StreamableFile> {
    const media = await this.mediaService.findContentById(id);
    return new StreamableFile(media.data, { type: media.mimeType });
  }
}
