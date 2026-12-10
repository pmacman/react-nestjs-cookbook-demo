import { and, asc, count, eq, exists, gte, ilike, inArray, sql, type SQL } from 'drizzle-orm';

import type { Database } from '../client';
import type { PaginatedResult } from '../models/paginated-result';
import { RecipeSearchOptions } from '../models/recipe-search-options';
import type { RecipeDetailDto, RecipeDto } from '../models/recipe.dto.js';
import {
  cuisineTable,
  difficultyTable,
  mealTypeTable,
  recipeMealTypeTable,
  recipeTable,
} from '../models/schema';

export class RecipeRepository {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<RecipeDto[]> {
    return this.db
      .select({
        id: recipeTable.id,
        name: recipeTable.name,
        prepTimeMinutes: recipeTable.prepTimeMinutes,
        cookTimeMinutes: recipeTable.cookTimeMinutes,
        servings: recipeTable.servings,
        difficulty: difficultyTable.name,
        cuisine: cuisineTable.name,
        mealTypes: sql<string[]>`ARRAY(
          SELECT ${mealTypeTable.name}
          FROM ${recipeMealTypeTable}
          INNER JOIN ${mealTypeTable}
            ON ${recipeMealTypeTable.mealTypeId} = ${mealTypeTable.id}
          WHERE ${recipeMealTypeTable.recipeId} = ${recipeTable.id}
          ORDER BY ${mealTypeTable.name}
        )`,
        caloriesPerServing: recipeTable.caloriesPerServing,
        imageId: recipeTable.imageId,
        rating: recipeTable.rating,
        reviewCount: recipeTable.reviewCount,
      })
      .from(recipeTable)
      .innerJoin(cuisineTable, eq(recipeTable.cuisineId, cuisineTable.id))
      .innerJoin(difficultyTable, eq(recipeTable.difficultyId, difficultyTable.id))
      .orderBy(asc(recipeTable.id));
  }

  async findById(id: number): Promise<RecipeDetailDto | null> {
    const [recipe] = await this.db
      .select({
        id: recipeTable.id,
        name: recipeTable.name,
        prepTimeMinutes: recipeTable.prepTimeMinutes,
        cookTimeMinutes: recipeTable.cookTimeMinutes,
        servings: recipeTable.servings,
        difficulty: difficultyTable.name,
        cuisine: cuisineTable.name,
        mealTypes: sql<string[]>`ARRAY(
          SELECT ${mealTypeTable.name}
          FROM ${recipeMealTypeTable}
          INNER JOIN ${mealTypeTable}
            ON ${recipeMealTypeTable.mealTypeId} = ${mealTypeTable.id}
          WHERE ${recipeMealTypeTable.recipeId} = ${recipeTable.id}
          ORDER BY ${mealTypeTable.name}
        )`,
        caloriesPerServing: recipeTable.caloriesPerServing,
        imageId: recipeTable.imageId,
        rating: recipeTable.rating,
        reviewCount: recipeTable.reviewCount,
        ingredients: recipeTable.ingredients,
        instructions: recipeTable.instructions,
      })
      .from(recipeTable)
      .innerJoin(cuisineTable, eq(recipeTable.cuisineId, cuisineTable.id))
      .innerJoin(difficultyTable, eq(recipeTable.difficultyId, difficultyTable.id))
      .where(eq(recipeTable.id, id))
      .limit(1);

    return recipe ?? null;
  }

  async search(options: RecipeSearchOptions = {}): Promise<PaginatedResult<RecipeDto>> {
    for (const [name, value] of [
      ['offset', options.offset],
      ['limit', options.limit],
    ] as const) {
      if (value !== undefined && (!Number.isSafeInteger(value) || value < 0)) {
        throw new RangeError(`${name} must be a non-negative safe integer`);
      }
    }

    const filters: SQL[] = [];

    if (options.difficultyId !== undefined) {
      filters.push(eq(recipeTable.difficultyId, options.difficultyId));
    }

    if (options.cuisineId !== undefined) {
      filters.push(eq(recipeTable.cuisineId, options.cuisineId));
    }

    if (options.minRating !== undefined) {
      filters.push(gte(recipeTable.rating, options.minRating));
    }

    if (options.name) {
      filters.push(ilike(recipeTable.name, `%${options.name}%`));
    }

    if (options.mealTypeIds?.length) {
      filters.push(
        exists(
          this.db
            .select({ id: recipeMealTypeTable.recipeId })
            .from(recipeMealTypeTable)
            .where(
              and(
                eq(recipeMealTypeTable.recipeId, recipeTable.id),
                inArray(recipeMealTypeTable.mealTypeId, options.mealTypeIds),
              ),
            ),
        ),
      );
    }

    if (options.ingredients) {
      filters.push(sql`
        EXISTS (
          SELECT 1
          FROM unnest(${recipeTable.ingredients}) AS ingredient(value)
          WHERE ingredient.value ILIKE ${`%${options.ingredients}%`}
        )
      `);
    }

    const where = and(...filters);
    const query = this.db
      .select({
        id: recipeTable.id,
        name: recipeTable.name,
        prepTimeMinutes: recipeTable.prepTimeMinutes,
        cookTimeMinutes: recipeTable.cookTimeMinutes,
        servings: recipeTable.servings,
        difficulty: difficultyTable.name,
        cuisine: cuisineTable.name,
        mealTypes: sql<string[]>`ARRAY(
          SELECT ${mealTypeTable.name}
          FROM ${recipeMealTypeTable}
          INNER JOIN ${mealTypeTable}
            ON ${recipeMealTypeTable.mealTypeId} = ${mealTypeTable.id}
          WHERE ${recipeMealTypeTable.recipeId} = ${recipeTable.id}
          ORDER BY ${mealTypeTable.name}
        )`,
        caloriesPerServing: recipeTable.caloriesPerServing,
        imageId: recipeTable.imageId,
        rating: recipeTable.rating,
        reviewCount: recipeTable.reviewCount,
      })
      .from(recipeTable)
      .innerJoin(cuisineTable, eq(recipeTable.cuisineId, cuisineTable.id))
      .innerJoin(difficultyTable, eq(recipeTable.difficultyId, difficultyTable.id))
      .where(where)
      .orderBy(asc(recipeTable.name))
      .$dynamic();

    if (options.offset !== undefined) {
      query.offset(options.offset);
    }

    if (options.limit !== undefined) {
      query.limit(options.limit);
    }

    const [results, counts] = await Promise.all([
      query,
      this.db
        .select({ total: count() })
        .from(recipeTable)
        .innerJoin(cuisineTable, eq(recipeTable.cuisineId, cuisineTable.id))
        .innerJoin(difficultyTable, eq(recipeTable.difficultyId, difficultyTable.id))
        .where(where),
    ]);
    const countResult = counts[0];
    if (!countResult) {
      throw new Error('Recipe count query returned no rows');
    }
    const total = countResult.total;
    const offset = options.offset ?? 0;
    const limit = options.limit;

    return {
      count: total,
      page: limit ? Math.floor(offset / limit) + 1 : 1,
      results,
      totalPages: limit ? Math.max(1, Math.ceil(total / limit)) : 1,
      hasNext: limit !== 0 && offset + results.length < total,
      hasPrevious: offset > 0,
    };
  }
}
