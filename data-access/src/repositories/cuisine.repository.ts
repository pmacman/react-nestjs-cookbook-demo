import { asc, eq } from 'drizzle-orm';

import type { Database } from '../client';
import { cuisineTable } from '../schema';

export class CuisineRepository {
  constructor(private readonly db: Database) {}

  async findAll() {
    return this.db
      .select()
      .from(cuisineTable)
      .orderBy(asc(cuisineTable.name));
  }

  async findById(id: number) {
    const [cuisine] = await this.db
      .select()
      .from(cuisineTable)
      .where(eq(cuisineTable.id, id))
      .limit(1);

    return cuisine ?? null;
  }
}
