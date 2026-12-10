import type { NamedItemDto } from '@cookbook/data-access/models';
import { TagRepository } from '@cookbook/data-access/repositories';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class TagsService {
  constructor(
    @Inject(TagRepository)
    private readonly tagRepository: TagRepository,
  ) {}

  async findAll(): Promise<NamedItemDto[]> {
    return await this.tagRepository.findAll();
  }
}
