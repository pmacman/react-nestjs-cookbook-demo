import { asc, eq } from 'drizzle-orm';

import type { Database } from '../client';
import { LookupDto } from '../models';
import { mealTypeTable } from '../schema';

export class MealTypeRepository {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<LookupDto[]> {
    return this.db
      .select({ id: mealTypeTable.id, name: mealTypeTable.name })
      .from(mealTypeTable)
      .orderBy(asc(mealTypeTable.name));
  }

  async findById(id: number): Promise<LookupDto | null> {
    const [mealType] = await this.db
      .select({ id: mealTypeTable.id, name: mealTypeTable.name })
      .from(mealTypeTable)
      .where(eq(mealTypeTable.id, id))
      .limit(1);

    return mealType ?? null;
  }
}
