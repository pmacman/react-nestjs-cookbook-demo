import { integer, pgTable, text } from 'drizzle-orm/pg-core';

export const mealTypeTable = pgTable('meal_type', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: text('name').notNull().unique(),
});

export type MealType = typeof mealTypeTable.$inferSelect;
