import { index, integer, pgTable, primaryKey } from 'drizzle-orm/pg-core';
import { mealType } from './meal-type';
import { recipe } from './recipe';

export const recipeMealType = pgTable(
  'recipe_meal_type',
  {
    recipeId: integer('recipe_id')
      .notNull()
      .references(() => recipe.id, { onDelete: 'cascade' }),

    mealTypeId: integer('meal_type_id')
      .notNull()
      .references(() => mealType.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({
      columns: [table.recipeId, table.mealTypeId],
    }),

    index('idx_recipe_meal_types_meal_type_id').on(table.mealTypeId),
  ],
);

export type RecipeMealType = typeof recipeMealType.$inferSelect;
