import type { RecipeSearchOptions } from '@cookbook/data-access';
import {
  Controller,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { RecipeSearchPipe } from '../models/recipe-search.dto.js';
import type { RecipeDetailDto, RecipeDto } from '../models/recipe.dto.js';
import { RecipesService } from './recipes.service.js';

@Controller('recipes')
export class RecipesController {
  constructor(
    @Inject(RecipesService) private readonly recipesService: RecipesService,
  ) {}

  @Get()
  findAll(): Promise<RecipeDto[]> {
    return this.recipesService.findAll();
  }

  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number): Promise<RecipeDetailDto> {
    return this.recipesService.findById(id);
  }

  @Get('search')
  search(
    @Query(new RecipeSearchPipe()) query: RecipeSearchOptions,
  ): Promise<RecipeDto[]> {
    return this.recipesService.search(query);
  }
}
