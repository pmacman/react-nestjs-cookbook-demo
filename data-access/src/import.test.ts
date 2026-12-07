import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { loadRecipes } from './import';

function recipe(name: string) {
  return {
    name,
    ingredients: [],
    instructions: [],
    prepTimeMinutes: 0,
    cookTimeMinutes: 0,
    servings: 1,
    difficulty: 'Easy',
    cuisine: 'Test',
    caloriesPerServing: 0,
    tags: [],
    rating: null,
    reviewCount: 0,
    mealType: [],
  };
}

test('matches numbered images to recipe order, not directory order', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'cookbook-import-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(path.join(dir, 'images'));
  await writeFile(
    path.join(dir, 'cookbook.json'),
    JSON.stringify({ recipes: [recipe('First'), recipe('Second')] }),
  );
  await writeFile(path.join(dir, 'images', '2.webp'), 'second');
  await writeFile(path.join(dir, 'images', '1.webp'), 'first');

  const recipes = await loadRecipes(dir);
  assert.deepEqual(
    recipes.map(({ recipe, fileName, data }) => [recipe.name, fileName, data.toString()]),
    [
      ['First', '1.webp', 'first'],
      ['Second', '2.webp', 'second'],
    ],
  );
});

test('rejects missing or extra images before connecting to the database', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'cookbook-import-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(path.join(dir, 'images'));
  await writeFile(path.join(dir, 'cookbook.json'), JSON.stringify({ recipes: [recipe('First')] }));
  await assert.rejects(loadRecipes(dir), /one numbered WebP image per recipe/);
  await writeFile(path.join(dir, 'images', '1.webp'), 'first');
  await writeFile(path.join(dir, 'images', '2.webp'), 'extra');
  await assert.rejects(loadRecipes(dir), /one numbered WebP image per recipe/);
});

test('rejects malformed recipe relationships', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'cookbook-import-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await writeFile(
    path.join(dir, 'cookbook.json'),
    JSON.stringify({ recipes: [{ ...recipe('First'), tags: null }] }),
  );
  await assert.rejects(loadRecipes(dir), /invalid recipe/);
});
