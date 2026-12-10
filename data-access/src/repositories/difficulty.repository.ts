import { asc, eq } from 'drizzle-orm';
import type { Database } from '../client';
import type { NamedItemDto } from '../models/named-item.dto';
import { difficultyTable } from '../models/schema';

export class DifficultyRepository {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<NamedItemDto[]> {
    return this.db
      .select({ id: difficultyTable.id, name: difficultyTable.name })
      .from(difficultyTable)
      .orderBy(asc(difficultyTable.name));
  }

  async findById(id: number): Promise<NamedItemDto | null> {
    const [difficulty] = await this.db
      .select()
      .from(difficultyTable)
      .where(eq(difficultyTable.id, id))
      .limit(1);

    return difficulty ?? null;
  }
}
