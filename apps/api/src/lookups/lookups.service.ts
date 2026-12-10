import { RecipeLookupsDto } from '@cookbook/data-access/models';
import {
  CuisineRepository,
  DifficultyRepository,
  MealTypeRepository,
} from '@cookbook/data-access/repositories';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class LookupsService {
  constructor(
    @Inject(CuisineRepository)
    private readonly cuisineRepository: CuisineRepository,
    @Inject(DifficultyRepository)
    private readonly difficultyRepository: DifficultyRepository,
    @Inject(MealTypeRepository)
    private readonly mealTypeRepository: MealTypeRepository,
  ) {}

  async getLookups(): Promise<RecipeLookupsDto> {
    const lookups: RecipeLookupsDto = {
      cuisines: await this.cuisineRepository.findAll(),
      difficulties: await this.difficultyRepository.findAll(),
      mealTypes: await this.mealTypeRepository.findAll(),
    };

    return lookups;
  }
}
