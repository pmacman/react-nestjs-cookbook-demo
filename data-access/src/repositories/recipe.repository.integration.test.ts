import { afterAll, describe, expect, it } from 'vitest';
import { createDatabaseClient } from '../client';
import { RecipeRepository } from './recipe.repository';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not defined.');
}

const { db, pool } = createDatabaseClient(connectionString);
const repository = new RecipeRepository(db);

afterAll(async () => {
  await pool.end();
});

describe('RecipeRepository', () => {
  describe('findAll', () => {
    it('returns recipes', async () => {
      const recipes = await repository.findAll();

      expect(recipes.length).toBeGreaterThan(0);
    });

    it('returns recipes ordered by id', async () => {
      const recipes = await repository.findAll();
      const ids = recipes.map((recipe) => recipe.id);

      expect(ids).toEqual([...ids]);
    });
  });

  describe('findById', () => {
    it('returns single recipe by id', async () => {
      const result = await repository.findById(1);

      expect(result).not.toBeNull();
    });

    it('returns null for a nonexistent recipe', async () => {
      const result = await repository.findById(-1);

      expect(result).toBeNull();
    });
  });

  describe('search', () => {
    it('returns recipes matching search criteria', async () => {
      const filters = {
        cuisineId: 1,
        difficultyId: 1,
        ingredients: 'pizza dough',
        mealTypeIds: [1, 2],
        minRating: 4.1,
        name: 'pizza',
        offset: 0,
        limit: 10,
      };

      const results = await repository.search(filters);

      expect(results.count).toBeGreaterThan(0);
      expect(results.results.length).toBeGreaterThan(0);
    });

    it('paginates filtered results and supports offset or limit independently', async () => {
      const filters = { name: 'pizza' };
      const { count, results } = await repository.search(filters);
      expect(results.length).toBeGreaterThan(1);
      expect(count).toBe(results.length);
      expect(await repository.search({ ...filters, limit: 1 })).toEqual({
        count,
        page: 1,
        results: results.slice(0, 1),
        totalPages: count,
        hasNext: true,
        hasPrevious: false,
      });
      expect(await repository.search({ ...filters, offset: 1 })).toEqual({
        count,
        page: 1,
        results: results.slice(1),
        totalPages: 1,
        hasNext: false,
        hasPrevious: true,
      });
      expect(await repository.search({ ...filters, offset: 1, limit: 1 })).toEqual({
        count,
        page: 2,
        results: results.slice(1, 2),
        totalPages: count,
        hasNext: count > 2,
        hasPrevious: true,
      });
      expect(await repository.search({ ...filters, offset: 1, limit: 2 })).toEqual({
        count,
        page: 1,
        results: results.slice(1, 3),
        totalPages: Math.ceil(count / 2),
        hasNext: count > 3,
        hasPrevious: true,
      });
      expect(await repository.search({ ...filters, offset: count, limit: 1 })).toEqual({
        count,
        page: count + 1,
        results: [],
        totalPages: count,
        hasNext: false,
        hasPrevious: true,
      });
      expect(await repository.search({ ...filters, limit: 0 })).toEqual({
        count,
        page: 1,
        results: [],
        totalPages: 1,
        hasNext: false,
        hasPrevious: false,
      });
    });

    it('reports at least one page when no recipes match', async () => {
      expect(await repository.search({ name: 'no-such-recipe-!@#', limit: 10 })).toEqual({
        count: 0,
        page: 1,
        results: [],
        totalPages: 1,
        hasNext: false,
        hasPrevious: false,
      });
    });

    it('rejects invalid pagination values', async () => {
      await expect(repository.search({ limit: -1 })).rejects.toThrow(RangeError);
      await expect(repository.search({ offset: 1.5 })).rejects.toThrow(RangeError);
      await expect(repository.search({ limit: Number.NaN })).rejects.toThrow(RangeError);
    });
  });
});
