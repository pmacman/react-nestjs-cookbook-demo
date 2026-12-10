import type { NamedItemDto } from '@cookbook/data-access/models';
import { MealTypeRepository } from '@cookbook/data-access/repositories';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class MealTypesService {
  constructor(
    @Inject(MealTypeRepository)
    private readonly mealTypeRepository: MealTypeRepository,
  ) {}

  async findAll(): Promise<NamedItemDto[]> {
    return await this.mealTypeRepository.findAll();
  }
}
