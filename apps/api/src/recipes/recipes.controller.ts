import type {
  PagedResult,
  RecipeDetailDto,
  RecipeDto,
  RecipeSearchOptions,
} from '@cookbook/data-access/models';
import {
  BadRequestException,
  Controller,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  PipeTransform,
  Query,
} from '@nestjs/common';
import { RecipesService } from './recipes.service.js';

class RecipeSearchPipe implements PipeTransform {
  transform(query: Record<string, unknown>): RecipeSearchOptions {
    const text = (name: string): string | undefined => {
      const value = query[name];
      if (value === undefined) return undefined;
      if (typeof value !== 'string') {
        throw new BadRequestException(`${name} must be a string`);
      }
      return value;
    };

    const number = (name: string, value: unknown, integer: boolean): number => {
      if (typeof value !== 'string' || value.trim() === '') {
        throw new BadRequestException(`${name} must be a number`);
      }
      const parsed = Number(value);
      if (
        !Number.isFinite(parsed) ||
        (integer && !Number.isSafeInteger(parsed))
      ) {
        throw new BadRequestException(`${name} must be a valid number`);
      }
      return parsed;
    };

    const options: RecipeSearchOptions = {};
    for (const name of [
      'difficultyId',
      'cuisineId',
      'offset',
      'limit',
    ] as const) {
      if (query[name] !== undefined) {
        const value = number(name, query[name], true);
        if ((name === 'offset' || name === 'limit') && value < 0) {
          throw new BadRequestException(`${name} must be non-negative`);
        }
        options[name] = value;
      }
    }
    if (query.minRating !== undefined) {
      options.minRating = number('minRating', query.minRating, false);
    }
    if (query.mealTypeIds !== undefined) {
      const ids = Array.isArray(query.mealTypeIds)
        ? query.mealTypeIds
        : [query.mealTypeIds];
      options.mealTypeIds = ids.map((id: unknown) =>
        number('mealTypeIds', id, true),
      );
    }
    for (const name of ['name', 'ingredients'] as const) {
      const value = text(name);
      if (value !== undefined) options[name] = value;
    }
    options.offset ??= 0;
    options.limit ??= 10;
    return options;
  }
}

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
    @Query(new RecipeSearchPipe()) query: RecipeSearchOptions,
  ): Promise<PagedResult<RecipeDto>> {
    return this.recipesService.search(query);
  }

  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number): Promise<RecipeDetailDto> {
    return this.recipesService.findById(id);
  }
}
