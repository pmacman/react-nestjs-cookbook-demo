import { afterAll, describe, expect, it } from 'vitest';
import { createDatabaseClient } from '../client';
import { CuisineRepository } from './cuisine.repository';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not defined.');
}

const { db, pool } = createDatabaseClient(connectionString);
const repository = new CuisineRepository(db);

afterAll(async () => {
  await pool.end();
});

describe('CuisineRepository', () => {
  it('returns cuisines', async () => {
    const cuisines = await repository.findAll();

    expect(cuisines.length).toBeGreaterThan(0);
    expect(Object.keys(cuisines[0]!).sort()).toEqual(['id', 'name']);
  });

  it('returns a cuisine by id', async () => {
    const [cuisine] = await repository.findAll();

    await expect(repository.findById(cuisine!.id)).resolves.toEqual(cuisine);
  });

  it('returns cuisines ordered by name', async () => {
    const cuisines = await repository.findAll();
    const names = cuisines.map((cuisine) => cuisine.name);

    expect(names).toEqual([...names].sort());
  });

  it('returns null for a nonexistent cuisine', async () => {
    const result = await repository.findById(-1);

    expect(result).toBeNull();
  });
});
