import { asc, eq } from 'drizzle-orm';

import type { Database } from '../client';
import { tagTable } from '../models/schema';

export class TagRepository {
  constructor(private readonly db: Database) {}

  async findAll() {
    return this.db.select().from(tagTable).orderBy(asc(tagTable.name));
  }

  async findById(id: number) {
    const [tag] = await this.db.select().from(tagTable).where(eq(tagTable.id, id)).limit(1);

    return tag ?? null;
  }
}
