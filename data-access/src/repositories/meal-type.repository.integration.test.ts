import { afterAll, describe, expect, it } from 'vitest';

import { createDatabaseClient } from '../client';
import { MealTypeRepository } from './meal-type.repository';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not defined.');
}

const { db, pool } = createDatabaseClient(connectionString);
const repository = new MealTypeRepository(db);

afterAll(async () => {
  await pool.end();
});

describe('MealTypeRepository', () => {
  it('returns meal types', async () => {
    const mealTypes = await repository.findAll();

    expect(mealTypes.length).toBeGreaterThan(0);
  });

  it('returns meal types ordered by name', async () => {
    const mealTypes = await repository.findAll();
    const names = mealTypes.map((mealType) => mealType.name);

    expect(names).toEqual([...names].sort());
  });

  it('returns null for a nonexistent meal type', async () => {
    const result = await repository.findById(-1);

    expect(result).toBeNull();
  });
});
