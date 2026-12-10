import { asc, eq } from 'drizzle-orm';

import type { Database } from '../client';
import { NamedItemDto } from '../models';
import { mealTypeTable } from '../models/schema';

export class MealTypeRepository {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<NamedItemDto[]> {
    return this.db
      .select({ id: mealTypeTable.id, name: mealTypeTable.name })
      .from(mealTypeTable)
      .orderBy(asc(mealTypeTable.name));
  }

  async findById(id: number): Promise<NamedItemDto | null> {
    const [mealType] = await this.db
      .select({ id: mealTypeTable.id, name: mealTypeTable.name })
      .from(mealTypeTable)
      .where(eq(mealTypeTable.id, id))
      .limit(1);

    return mealType ?? null;
  }
}
