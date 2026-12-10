import type {
  RecipeDetailDto,
  RecipeDto,
  RecipeSearchOptions,
} from '@cookbook/data-access/models';
import {
  Controller,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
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
  search(@Query() query: RecipeSearchOptions): Promise<RecipeDto[]> {
    return this.recipesService.search(query);
  }
}
