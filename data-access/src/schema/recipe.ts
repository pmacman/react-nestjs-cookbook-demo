import { sql } from 'drizzle-orm';
import { check, index, integer, numeric, pgTable, text } from 'drizzle-orm/pg-core';
import { cuisineTable } from './cuisine';
import { difficultyTable } from './difficulty';
import { mediaTable } from './media';

export const recipeTable = pgTable(
  'recipe',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    name: text('name').notNull(),
    ingredients: text('ingredients').array().notNull(),
    instructions: text('instructions').array().notNull(),
    prepTimeMinutes: integer('prep_time_minutes').notNull(),
    cookTimeMinutes: integer('cook_time_minutes').notNull(),
    servings: integer('servings').notNull(),

    difficultyId: integer('difficulty_id')
      .notNull()
      .references(() => difficultyTable.id),

    cuisineId: integer('cuisine_id')
      .notNull()
      .references(() => cuisineTable.id),

    caloriesPerServing: integer('calories_per_serving').notNull(),

    imageId: integer('image_id').references(() => mediaTable.id, { onDelete: 'set null' }),

    rating: numeric('rating', {
      precision: 2,
      scale: 1,
      mode: 'number',
    }),

    reviewCount: integer('review_count').notNull().default(0),
  },
  (table) => [
    /* Check Constraints */

    check('chk_recipes_rating', sql`${table.rating} BETWEEN 0 AND 5`),
    check('chk_recipes_servings', sql`${table.servings} > 0`),
    check('chk_recipes_prep_time', sql`${table.prepTimeMinutes} >= 0`),
    check('chk_recipes_cook_time', sql`${table.cookTimeMinutes} >= 0`),
    check('chk_recipes_calories', sql`${table.caloriesPerServing} >= 0`),
    check('chk_recipes_review_count', sql`${table.reviewCount} >= 0`),

    /* Indexes */

    index('idx_recipes_difficulty_id').on(table.difficultyId),
    index('idx_recipes_cuisine_id').on(table.cuisineId),
    index('idx_recipes_image_id').on(table.imageId),
  ],
);

export type Recipe = typeof recipeTable.$inferSelect;
