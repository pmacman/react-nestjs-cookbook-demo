import { config } from 'dotenv';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { Client } from 'pg';

type SourceRecipe = {
  name: string;
  ingredients: string[];
  instructions: string[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: string;
  cuisine: string;
  caloriesPerServing: number;
  tags: string[];
  rating: number | null;
  reviewCount: number;
  mealType: string[];
};

type ImportRecipe = { recipe: SourceRecipe; fileName: string; data: Buffer };

function isSourceRecipe(value: unknown): value is SourceRecipe {
  if (typeof value !== 'object' || value === null) return false;
  const recipe = value as Record<string, unknown>;
  const strings = ['name', 'difficulty', 'cuisine'];
  const integers = [
    'prepTimeMinutes',
    'cookTimeMinutes',
    'servings',
    'caloriesPerServing',
    'reviewCount',
  ];
  const arrays = ['ingredients', 'instructions', 'tags', 'mealType'];
  return (
    strings.every((key) => typeof recipe[key] === 'string') &&
    integers.every((key) => Number.isInteger(recipe[key])) &&
    arrays.every(
      (key) =>
        Array.isArray(recipe[key]) &&
        recipe[key].every((item: unknown) => typeof item === 'string'),
    ) &&
    (recipe.rating === null ||
      (typeof recipe.rating === 'number' && Number.isFinite(recipe.rating)))
  );
}

export async function loadRecipes(dataDir: string): Promise<ImportRecipe[]> {
  const source: unknown = JSON.parse(await readFile(path.join(dataDir, 'cookbook.json'), 'utf8'));
  if (
    typeof source !== 'object' ||
    source === null ||
    !('recipes' in source) ||
    !Array.isArray(source.recipes) ||
    source.recipes.length === 0
  ) {
    throw new Error('cookbook.json must contain a non-empty recipes array');
  }

  const recipes: unknown[] = source.recipes;
  if (!recipes.every(isSourceRecipe)) throw new Error('cookbook.json contains an invalid recipe');
  const imageDir = path.join(dataDir, 'images');
  const files = (await readdir(imageDir)).filter((file) => file.toLowerCase().endsWith('.webp'));
  const expectedFiles = recipes.map((_, index) => `${index + 1}.webp`);
  if (
    files.length !== expectedFiles.length ||
    expectedFiles.some((file) => !files.includes(file))
  ) {
    throw new Error('Expected exactly one numbered WebP image per recipe, starting with 1.webp');
  }

  return Promise.all(
    expectedFiles.map(async (fileName, index) => {
      const data = await readFile(path.join(imageDir, fileName));
      if (data.length === 0) throw new Error(`Image ${fileName} is empty`);
      const recipe = recipes[index];
      if (!isSourceRecipe(recipe)) throw new Error(`Invalid recipe at position ${index + 1}`);
      return { recipe, fileName, data };
    }),
  );
}

export async function importRecipes(client: Client, recipes: ImportRecipe[]): Promise<void> {
  await client.query('BEGIN');
  try {
    const tables = await client.query<{ names: string | null }>(`
      SELECT string_agg(format('%I.%I', n.nspname, c.relname), ', ') AS names
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p') AND NOT c.relispartition
    `);
    const names = tables.rows[0]?.names;
    if (!names) throw new Error('No tables found in the public schema; run migrations first');
    await client.query(`TRUNCATE TABLE ${names} RESTART IDENTITY`);

    const cuisines = new Map<string, number>();
    const difficulties = new Map<string, number>();
    const tags = new Map<string, number>();
    const mealTypes = new Map<string, number>();

    async function lookup(
      table: 'cuisine' | 'difficulty' | 'tag' | 'meal_type',
      cache: Map<string, number>,
      name: string,
    ): Promise<number> {
      const existing = cache.get(name);
      if (existing !== undefined) return existing;
      const result = await client.query<{ id: number }>(
        `INSERT INTO ${table} (name) VALUES ($1) RETURNING id`,
        [name],
      );
      const id = result.rows[0]?.id;
      if (id === undefined) throw new Error(`Failed to insert ${table}: ${name}`);
      cache.set(name, id);
      return id;
    }

    for (const { recipe, fileName, data } of recipes) {
      const difficultyId = await lookup('difficulty', difficulties, recipe.difficulty);
      const cuisineId = await lookup('cuisine', cuisines, recipe.cuisine);
      const image = await client.query<{ id: number }>(
        `INSERT INTO media (data, file_name, mime_type, size_bytes)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [data, fileName, 'image/webp', data.length],
      );
      const imageId = image.rows[0]?.id;
      if (imageId === undefined) throw new Error(`Failed to insert image: ${fileName}`);
      const inserted = await client.query<{ id: number }>(
        `INSERT INTO recipe
          (name, ingredients, instructions, prep_time_minutes, cook_time_minutes, servings,
           difficulty_id, cuisine_id, calories_per_serving, image_id, rating, review_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
        [
          recipe.name,
          recipe.ingredients,
          recipe.instructions,
          recipe.prepTimeMinutes,
          recipe.cookTimeMinutes,
          recipe.servings,
          difficultyId,
          cuisineId,
          recipe.caloriesPerServing,
          imageId,
          recipe.rating,
          recipe.reviewCount,
        ],
      );
      const recipeId = inserted.rows[0]?.id;
      if (recipeId === undefined) throw new Error(`Failed to insert recipe: ${recipe.name}`);
      for (const name of new Set(recipe.tags)) {
        const tagId = await lookup('tag', tags, name);
        await client.query('INSERT INTO recipe_tag (recipe_id, tag_id) VALUES ($1, $2)', [
          recipeId,
          tagId,
        ]);
      }
      for (const name of new Set(recipe.mealType)) {
        const mealTypeId = await lookup('meal_type', mealTypes, name);
        await client.query(
          'INSERT INTO recipe_meal_type (recipe_id, meal_type_id) VALUES ($1, $2)',
          [recipeId, mealTypeId],
        );
      }
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

async function main(): Promise<void> {
  config({ path: path.resolve(__dirname, '../.env'), quiet: true });
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  const recipes = await loadRecipes(path.resolve(__dirname, '../data'));
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await importRecipes(client, recipes);
  } finally {
    await client.end();
  }
  console.log(`Imported ${recipes.length} recipes and images.`);
}

if (require.main === module) {
  main().catch((error: unknown) => {
    console.error('Import failed:', error);
    process.exitCode = 1;
  });
}
