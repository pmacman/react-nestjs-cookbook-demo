# React NestJS Cookbook Demo

## ℹ️ Overview

## Database import

Set `DATABASE_URL` in `data-access/.env` (or in the environment), run `npm run db:migrate`,
then run `npm run db:import` from the repository root. **This replaces all data in all
tables in the PostgreSQL `public` schema and resets their identity sequences.** Migration
history in Drizzle's separate `drizzle` schema is preserved. The import runs in a single
transaction, so an error rolls back the truncation and inserts.

The importer reads `data-access/data/cookbook.json` and requires exactly one numbered WebP
image per recipe in `data-access/data/images`: `1.webp` for the first recipe, `2.webp` for
the second, and so on. It stores image bytes in the database.

## 📄 License

MIT
