import { RecipeRepository } from '@cookbook/data-access/repositories';

import {
  type PaginatedResult,
  type RecipeDetailDto,
  type RecipeDto,
  type RecipeSearchOptions,
} from '@cookbook/data-access/models';

import { Inject, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class RecipesService {
  constructor(
    @Inject(RecipeRepository)
    private readonly recipeRepository: RecipeRepository,
  ) {}

  async findAll(): Promise<RecipeDto[]> {
    return await this.recipeRepository.findAll();
  }

  async findById(id: number): Promise<RecipeDetailDto> {
    const recipe = await this.recipeRepository.findById(id);
    if (!recipe) {
      throw new NotFoundException(`Recipe with id ${id} not found`);
    }
    return recipe;
  }

  async search(
    options: RecipeSearchOptions,
  ): Promise<PaginatedResult<RecipeDto>> {
    return await this.recipeRepository.search(options);
  }
}
