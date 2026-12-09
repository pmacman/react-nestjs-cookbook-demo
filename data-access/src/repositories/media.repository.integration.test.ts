import { afterAll, describe, expect, it } from 'vitest';

import { createDatabaseClient } from '../client';
import { MediaRepository } from './media.repository';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not defined.');
}

const { db, pool } = createDatabaseClient(connectionString);
const repository = new MediaRepository(db);

afterAll(async () => {
  await pool.end();
});

describe('MediaRepository', () => {
  it('returns media metadata by id', async () => {
    const media = await repository.findMetadataById(1);

    expect(media).not.toBeNull();
  });

  it('returns media content by id', async () => {
    const media = await repository.findContentById(1);

    expect(media).not.toBeNull();
  });

  it('returns null for a nonexistent media', async () => {
    const result = await repository.findMetadataById(-1);

    expect(result).toBeNull();
  });
});
