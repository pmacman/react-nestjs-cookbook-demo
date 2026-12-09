import { Controller, Get, Inject } from '@nestjs/common';
import type { NamedItemDto } from '../models/named-item.dto.js';
import { TagsService } from './tags.service.js';

@Controller('tags')
export class TagsController {
  constructor(@Inject(TagsService) private readonly tagsService: TagsService) {}

  @Get()
  findAll(): Promise<NamedItemDto[]> {
    return this.tagsService.findAll();
  }
}
