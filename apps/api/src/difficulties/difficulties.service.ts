import type { LookupDto } from '@cookbook/data-access/models';
import { DifficultyRepository } from '@cookbook/data-access/repositories';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class DifficultiesService {
  constructor(
    @Inject(DifficultyRepository)
    private readonly difficultyRepository: DifficultyRepository,
  ) {}

  async findAll(): Promise<LookupDto[]> {
    return await this.difficultyRepository.findAll();
  }
}
