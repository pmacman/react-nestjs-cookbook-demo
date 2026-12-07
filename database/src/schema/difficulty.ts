import { integer, pgTable, text } from 'drizzle-orm/pg-core';

export const difficulty = pgTable('difficulty', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: text('name').notNull().unique(),
});

export type Difficulty = typeof difficulty.$inferSelect;
