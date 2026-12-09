import { and, asc, eq, exists, gte, ilike, inArray, sql, type SQL } from 'drizzle-orm';

import type { Database } from '../client';
import { cuisineTable, difficultyTable, recipeMealTypeTable, recipeTable } from '../schema';
import { RecipeSearchOptions } from './recipe-search-options';

export class RecipeRepository {
  constructor(private readonly db: Database) {}

  async findAll() {
    return this.db
      .select({
        id: recipeTable.id,
        name: recipeTable.name,
        prepTimeMinutes: recipeTable.prepTimeMinutes,
        cookTimeMinutes: recipeTable.cookTimeMinutes,
        servings: recipeTable.servings,
        difficulty: difficultyTable.name,
        cuisine: cuisineTable.name,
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

  async findById(id: number) {
    const recipe = await this.db
      .select({
        id: recipeTable.id,
        name: recipeTable.name,
        prepTimeMinutes: recipeTable.prepTimeMinutes,
        cookTimeMinutes: recipeTable.cookTimeMinutes,
        servings: recipeTable.servings,
        difficulty: difficultyTable.name,
        cuisine: cuisineTable.name,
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
      .where(eq(recipeTable.id, id));

    return recipe ?? null;
  }

  // async findById(id: number) {
  //   const [recipe] = await this.db
  //     .select()
  //     .from(recipeTable)
  //     .where(eq(recipeTable.id, id))
  //     .limit(1);

  //   return recipe ?? null;
  // }

  async search(options: RecipeSearchOptions = {}) {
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

    return this.db
      .select({
        id: recipeTable.id,
        name: recipeTable.name,
        prepTimeMinutes: recipeTable.prepTimeMinutes,
        cookTimeMinutes: recipeTable.cookTimeMinutes,
        servings: recipeTable.servings,
        difficulty: difficultyTable.name,
        cuisine: cuisineTable.name,
        caloriesPerServing: recipeTable.caloriesPerServing,
        imageId: recipeTable.imageId,
        rating: recipeTable.rating,
        reviewCount: recipeTable.reviewCount,
      })
      .from(recipeTable)
      .innerJoin(cuisineTable, eq(recipeTable.cuisineId, cuisineTable.id))
      .innerJoin(difficultyTable, eq(recipeTable.difficultyId, difficultyTable.id))
      .where(and(...filters))
      .orderBy(asc(recipeTable.name));

    // return this.db
    //   .select()
    //   .from(recipeTable)
    //   .where(and(...filters))
    //   .orderBy(asc(recipeTable.name));
  }
}
