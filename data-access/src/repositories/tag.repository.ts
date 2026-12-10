import { asc, eq } from 'drizzle-orm';

import type { Database } from '../client';
import { LookupDto } from '../models';
import { tagTable } from '../schema';

export class TagRepository {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<LookupDto[]> {
    return this.db
      .select({ id: tagTable.id, name: tagTable.name })
      .from(tagTable)
      .orderBy(asc(tagTable.name));
  }

  async findById(id: number): Promise<LookupDto | null> {
    const [tag] = await this.db
      .select({ id: tagTable.id, name: tagTable.name })
      .from(tagTable)
      .where(eq(tagTable.id, id))
      .limit(1);

    return tag ?? null;
  }
}
