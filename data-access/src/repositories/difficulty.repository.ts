import { asc, eq } from 'drizzle-orm';
import type { Database } from '../client';
import type { LookupDto } from '../models/lookup.dto';
import { difficultyTable } from '../schema';

export class DifficultyRepository {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<LookupDto[]> {
    return this.db
      .select({ id: difficultyTable.id, name: difficultyTable.name })
      .from(difficultyTable)
      .orderBy(asc(difficultyTable.name));
  }

  async findById(id: number): Promise<LookupDto | null> {
    const [difficulty] = await this.db
      .select()
      .from(difficultyTable)
      .where(eq(difficultyTable.id, id))
      .limit(1);

    return difficulty ?? null;
  }
}
