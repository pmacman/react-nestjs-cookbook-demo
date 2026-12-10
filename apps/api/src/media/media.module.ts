import { createDatabaseClient } from '@cookbook/data-access';
import { MediaRepository } from '@cookbook/data-access/repositories';
import { Injectable, Module, OnApplicationShutdown } from '@nestjs/common';
import { MediaController } from './media.controller.js';
import { MediaService } from './media.service.js';

@Injectable()
class ManagedMediaRepository
  extends MediaRepository
  implements OnApplicationShutdown
{
  private readonly pool: ReturnType<typeof createDatabaseClient>['pool'];

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is required');
    }

    const { db, pool } = createDatabaseClient(connectionString);
    super(db);
    this.pool = pool;
  }

  async onApplicationShutdown() {
    await this.pool.end();
  }
}

@Module({
  controllers: [MediaController],
  providers: [
    MediaService,
    { provide: MediaRepository, useClass: ManagedMediaRepository },
  ],
  exports: [MediaRepository],
})
export class MediaModule {}
