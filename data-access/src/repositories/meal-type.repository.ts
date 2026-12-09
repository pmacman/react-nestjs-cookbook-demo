import { asc, eq } from 'drizzle-orm';

import type { Database } from '../client';
import { mealTypeTable } from '../models/schema';

export class MealTypeRepository {
  constructor(private readonly db: Database) {}

  async findAll() {
    return this.db.select().from(mealTypeTable).orderBy(asc(mealTypeTable.name));
  }

  async findById(id: number) {
    const [mealType] = await this.db
      .select()
      .from(mealTypeTable)
      .where(eq(mealTypeTable.id, id))
      .limit(1);

    return mealType ?? null;
  }
}
