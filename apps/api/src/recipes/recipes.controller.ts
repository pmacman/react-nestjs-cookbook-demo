import type {
  PaginatedResult,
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

  @Get('search')
  search(
    @Query() query: RecipeSearchOptions,
    @Query('offset', new ParseIntPipe({ optional: true })) offset?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ): Promise<PaginatedResult<RecipeDto>> {
    return this.recipesService.search({
      ...query,
      offset: offset ?? 0,
      limit: limit ?? 20,
    });
  }

  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number): Promise<RecipeDetailDto> {
    return this.recipesService.findById(id);
  }
}
