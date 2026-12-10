import { asc, eq } from 'drizzle-orm';

import type { Database } from '../client';
import { NamedItemDto } from '../models';
import { tagTable } from '../models/schema';

export class TagRepository {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<NamedItemDto[]> {
    return this.db
      .select({ id: tagTable.id, name: tagTable.name })
      .from(tagTable)
      .orderBy(asc(tagTable.name));
  }

  async findById(id: number): Promise<NamedItemDto | null> {
    const [tag] = await this.db
      .select({ id: tagTable.id, name: tagTable.name })
      .from(tagTable)
      .where(eq(tagTable.id, id))
      .limit(1);

    return tag ?? null;
  }
}
