import {
  RecipeRepository,
  type RecipeSearchOptions,
} from '@cookbook/data-access';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  toRecipeDetailDto,
  toRecipeDto,
  type RecipeDetailDto,
  type RecipeDto,
} from '../models/recipe.dto.js';

@Injectable()
export class RecipesService {
  constructor(
    @Inject(RecipeRepository)
    private readonly recipeRepository: RecipeRepository,
  ) {}

  async findAll(): Promise<RecipeDto[]> {
    return (await this.recipeRepository.findAll()).map(toRecipeDto);
  }

  async findById(id: number): Promise<RecipeDetailDto> {
    const recipe = await this.recipeRepository.findById(id);
    if (!recipe) {
      throw new NotFoundException(`Recipe with id ${id} not found`);
    }
    return toRecipeDetailDto(recipe);
  }

  async search(options: RecipeSearchOptions): Promise<RecipeDto[]> {
    return (await this.recipeRepository.search(options)).map(toRecipeDto);
  }
}
