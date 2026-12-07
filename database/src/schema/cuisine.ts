import { integer, pgTable, text } from 'drizzle-orm/pg-core';

export const cuisine = pgTable('cuisine', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: text('name').notNull().unique(),
});

export type Cuisine = typeof cuisine.$inferSelect;
