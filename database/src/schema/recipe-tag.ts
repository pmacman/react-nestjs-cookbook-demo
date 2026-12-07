import { index, integer, pgTable, primaryKey } from 'drizzle-orm/pg-core';
import { recipe } from './recipe';
import { tags } from './tag';

export const recipeTag = pgTable(
  'recipe_tag',
  {
    recipeId: integer('recipe_id')
      .notNull()
      .references(() => recipe.id, { onDelete: 'cascade' }),

    tagId: integer('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({
      columns: [table.recipeId, table.tagId],
    }),

    index('idx_recipe_tags_tag_id').on(table.tagId),
  ],
);

export type RecipeTag = typeof recipeTag.$inferSelect;
