import { index, integer, pgTable, primaryKey } from 'drizzle-orm/pg-core';
import { recipeTable } from './recipe';
import { tagTable } from './tag';

export const recipeTagTable = pgTable(
  'recipe_tag',
  {
    recipeId: integer('recipe_id')
      .notNull()
      .references(() => recipeTable.id, { onDelete: 'cascade' }),

    tagId: integer('tag_id')
      .notNull()
      .references(() => tagTable.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({
      columns: [table.recipeId, table.tagId],
    }),

    index('idx_recipe_tags_tag_id').on(table.tagId),
  ],
);

export type RecipeTag = typeof recipeTagTable.$inferSelect;
