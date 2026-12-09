import { sql } from 'drizzle-orm';
import { check, customType, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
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

export const mediaTable = pgTable(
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

export type Media = typeof mediaTable.$inferSelect;
