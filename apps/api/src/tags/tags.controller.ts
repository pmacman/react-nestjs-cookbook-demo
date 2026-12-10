import type { NamedItemDto } from '@cookbook/data-access/models';
import { Controller, Get, Inject } from '@nestjs/common';
import { TagsService } from './tags.service.js';

@Controller('tags')
export class TagsController {
  constructor(@Inject(TagsService) private readonly tagsService: TagsService) {}

  @Get()
  findAll(): Promise<NamedItemDto[]> {
    return this.tagsService.findAll();
  }
}
