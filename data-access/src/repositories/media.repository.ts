import { eq } from 'drizzle-orm';

import type { Database } from '../client';
import { mediaTable } from '../models/schema';

export class MediaRepository {
  constructor(private readonly db: Database) {}

  async findMetadataById(id: number) {
    const [media] = await this.db
      .select({
        id: mediaTable.id,
        fileName: mediaTable.fileName,
        mimeType: mediaTable.mimeType,
        sizeBytes: mediaTable.sizeBytes,
        width: mediaTable.width,
        height: mediaTable.height,
      })
      .from(mediaTable)
      .where(eq(mediaTable.id, id))
      .limit(1);

    return media ?? null;
  }

  async findContentById(id: number) {
    const [media] = await this.db
      .select({
        data: mediaTable.data,
        mimeType: mediaTable.mimeType,
      })
      .from(mediaTable)
      .where(eq(mediaTable.id, id))
      .limit(1);

    return media ?? null;
  }
}
