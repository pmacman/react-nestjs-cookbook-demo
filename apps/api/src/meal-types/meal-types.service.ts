import { MealTypeRepository } from '@cookbook/data-access';
import { Inject, Injectable } from '@nestjs/common';
import { toNamedItemDto, type NamedItemDto } from '../models/named-item.dto.js';

@Injectable()
export class MealTypesService {
  constructor(
    @Inject(MealTypeRepository)
    private readonly mealTypeRepository: MealTypeRepository,
  ) {}

  async findAll(): Promise<NamedItemDto[]> {
    return (await this.mealTypeRepository.findAll()).map(toNamedItemDto);
  }
}
