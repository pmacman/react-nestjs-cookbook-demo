import { sql } from 'drizzle-orm';
import {
  check,
  customType,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type { Buffer } from 'node:buffer';

/* Custom Data Types */

const bytea = customType<{
  data: Buffer;
  driverData: Buffer;
}>({
  dataType() {
    return 'bytea';
  },
});

/* Lookup Tables */

export const difficulties = pgTable('difficulties', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: text('name').notNull().unique(),
});

export const cuisines = pgTable('cuisines', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: text('name').notNull().unique(),
});

export const tags = pgTable('tags', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: text('name').notNull().unique(),
});

export const mealTypes = pgTable('meal_types', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: text('name').notNull().unique(),
});

/* Media */

export const media = pgTable(
  'media',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    data: bytea('data').notNull(),
    fileName: text('file_name').notNull(),
    mimeType: text('mime_type').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    width: integer('width'),
    height: integer('height'),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check('chk_media_size_bytes', sql`${table.sizeBytes} > 0`),
    check('chk_media_data_length', sql`${table.sizeBytes} = octet_length(${table.data})`),
    check('chk_media_width', sql`${table.width} > 0`),
    check('chk_media_height', sql`${table.height} > 0`),
  ],
);

/* Recipes */

export const recipes = pgTable(
  'recipes',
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
      .references(() => difficulties.id),

    cuisineId: integer('cuisine_id')
      .notNull()
      .references(() => cuisines.id),

    caloriesPerServing: integer('calories_per_serving').notNull(),

    imageId: integer('image_id').references(() => media.id, { onDelete: 'set null' }),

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

/* Junction Tables */

export const recipeTags = pgTable(
  'recipe_tags',
  {
    recipeId: integer('recipe_id')
      .notNull()
      .references(() => recipes.id, { onDelete: 'cascade' }),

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

export const recipeMealTypes = pgTable(
  'recipe_meal_types',
  {
    recipeId: integer('recipe_id')
      .notNull()
      .references(() => recipes.id, { onDelete: 'cascade' }),

    mealTypeId: integer('meal_type_id')
      .notNull()
      .references(() => mealTypes.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({
      columns: [table.recipeId, table.mealTypeId],
    }),

    index('idx_recipe_meal_types_meal_type_id').on(table.mealTypeId),
  ],
);
