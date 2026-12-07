import { index, integer, pgTable, primaryKey } from 'drizzle-orm/pg-core';
import { mealTypeTable } from './meal-type';
import { recipeTable } from './recipe';

export const recipeMealTypeTable = pgTable(
  'recipe_meal_type',
  {
    recipeId: integer('recipe_id')
      .notNull()
      .references(() => recipeTable.id, { onDelete: 'cascade' }),

    mealTypeId: integer('meal_type_id')
      .notNull()
      .references(() => mealTypeTable.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({
      columns: [table.recipeId, table.mealTypeId],
    }),

    index('idx_recipe_meal_types_meal_type_id').on(table.mealTypeId),
  ],
);

export type RecipeMealType = typeof recipeMealTypeTable.$inferSelect;
