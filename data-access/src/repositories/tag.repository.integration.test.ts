import { afterAll, describe, expect, it } from 'vitest';

import { createDatabaseClient } from '../client';
import { TagRepository } from './tag.repository';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not defined.');
}

const { db, pool } = createDatabaseClient(connectionString);
const repository = new TagRepository(db);

afterAll(async () => {
  await pool.end();
});

describe('TagRepository', () => {
  it('returns tags', async () => {
    const tags = await repository.findAll();

    expect(tags.length).toBeGreaterThan(0);
  });

  it('returns tags ordered by name', async () => {
    const tags = await repository.findAll();
    const names = tags.map((tag) => tag.name);

    expect(names).toEqual([...names].sort());
  });

  it('returns null for a nonexistent tag', async () => {
    const result = await repository.findById(-1);

    expect(result).toBeNull();
  });
});
