import { asc, eq } from 'drizzle-orm';

import type { Database } from '../client';
import { difficultyTable } from '../models/schema';

export class DifficultyRepository {
  constructor(private readonly db: Database) {}

  async findAll() {
    return this.db.select().from(difficultyTable).orderBy(asc(difficultyTable.name));
  }

  async findById(id: number) {
    const [difficulty] = await this.db
      .select()
      .from(difficultyTable)
      .where(eq(difficultyTable.id, id))
      .limit(1);

    return difficulty ?? null;
  }
}
