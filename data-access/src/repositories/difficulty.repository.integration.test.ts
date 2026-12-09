import { afterAll, describe, expect, it } from 'vitest';

import { createDatabaseClient } from '../client';
import { DifficultyRepository } from './difficulty.repository';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not defined.');
}

const { db, pool } = createDatabaseClient(connectionString);
const repository = new DifficultyRepository(db);

afterAll(async () => {
  await pool.end();
});

describe('DifficultyRepository', () => {
  it('returns difficulties', async () => {
    const difficulties = await repository.findAll();

    expect(difficulties.length).toBeGreaterThan(0);
  });

  it('returns difficulties ordered by name', async () => {
    const difficulties = await repository.findAll();
    const names = difficulties.map((difficulty) => difficulty.name);

    expect(names).toEqual([...names].sort());
  });

  it('returns null for a nonexistent difficulty', async () => {
    const result = await repository.findById(-1);

    expect(result).toBeNull();
  });
});
