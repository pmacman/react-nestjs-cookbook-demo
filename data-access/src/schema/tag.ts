import { integer, pgTable, text } from 'drizzle-orm/pg-core';

export const tagTable = pgTable('tag', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: text('name').notNull().unique(),
});

export type Tag = typeof tagTable.$inferSelect;
