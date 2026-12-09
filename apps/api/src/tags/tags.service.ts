import { TagRepository } from '@cookbook/data-access';
import { Inject, Injectable } from '@nestjs/common';
import { toNamedItemDto, type NamedItemDto } from '../models/named-item.dto.js';

@Injectable()
export class TagsService {
  constructor(
    @Inject(TagRepository)
    private readonly tagRepository: TagRepository,
  ) {}

  async findAll(): Promise<NamedItemDto[]> {
    return (await this.tagRepository.findAll()).map(toNamedItemDto);
  }
}
