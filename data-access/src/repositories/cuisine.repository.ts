import { asc, eq } from 'drizzle-orm';
import type { Database } from '../client';
import type { NamedItemDto } from '../models/named-item.dto';
import { cuisineTable } from '../models/schema';

export class CuisineRepository {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<NamedItemDto[]> {
    return this.db
      .select({ id: cuisineTable.id, name: cuisineTable.name })
      .from(cuisineTable)
      .orderBy(asc(cuisineTable.name));
  }

  async findById(id: number): Promise<NamedItemDto | null> {
    const [cuisine] = await this.db
      .select({ id: cuisineTable.id, name: cuisineTable.name })
      .from(cuisineTable)
      .where(eq(cuisineTable.id, id))
      .limit(1);

    return cuisine ?? null;
  }
}
