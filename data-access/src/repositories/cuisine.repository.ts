import { asc, eq } from 'drizzle-orm';
import type { Database } from '../client';
import type { LookupDto } from '../models/lookup.dto';
import { cuisineTable } from '../schema';

export class CuisineRepository {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<LookupDto[]> {
    return this.db
      .select({ id: cuisineTable.id, name: cuisineTable.name })
      .from(cuisineTable)
      .orderBy(asc(cuisineTable.name));
  }

  async findById(id: number): Promise<LookupDto | null> {
    const [cuisine] = await this.db
      .select({ id: cuisineTable.id, name: cuisineTable.name })
      .from(cuisineTable)
      .where(eq(cuisineTable.id, id))
      .limit(1);

    return cuisine ?? null;
  }
}
