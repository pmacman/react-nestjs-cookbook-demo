import { DifficultyRepository } from '@cookbook/data-access';
import { Inject, Injectable } from '@nestjs/common';
import { toNamedItemDto, type NamedItemDto } from '../models/named-item.dto.js';

@Injectable()
export class DifficultiesService {
  constructor(
    @Inject(DifficultyRepository)
    private readonly difficultyRepository: DifficultyRepository,
  ) {}

  async findAll(): Promise<NamedItemDto[]> {
    return (await this.difficultyRepository.findAll()).map(toNamedItemDto);
  }
}
