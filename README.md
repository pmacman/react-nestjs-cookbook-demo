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

## API

Run `npm run build -w data-access` before starting the API. `npm run dev:api` loads
`data-access/.env` if present; alternatively, set `DATABASE_URL` in the process
environment. The `GET /api/cuisines` endpoint returns all cuisines ordered by name.

`GET /api/recipes` returns all recipes ordered by ID. `GET /api/recipes/search`
accepts optional `difficultyId`, `cuisineId`, `mealTypeIds`, `minRating`, `name`,
`ingredients`, `offset`, and `limit` query parameters and returns matches ordered by
name. Repeat `mealTypeIds` for multiple IDs, for example
`?mealTypeIds=1&mealTypeIds=2`. IDs must be safe integers, `minRating` a finite
number, and `offset` and `limit` non-negative safe integers. Invalid values return 400.
Search returns `count` (all matching recipes), `page` (one-based), `results`,
`totalPages`, `hasNext`, and `hasPrevious`. The API defaults to offset 0 and limit 20.
For a positive limit, page is `floor(offset / limit) + 1` and total pages is
`max(1, ceil(count / limit))`. A zero limit returns no results, page 1, one total
page, and no next page. `hasPrevious` indicates an offset greater than zero.
Repository searches without a limit return all remaining matches and report one page.
`GET /api/recipes/:id` returns a recipe with its ingredients and instructions;
an invalid ID returns 400 and a missing recipe returns 404.

API DTOs define the response fields independently of the database models. Recipe
search query parameters are parsed and validated by the recipe search pipe.

## 📄 License

MIT
