import { createDatabaseClient } from '@cookbook/data-access';
import { TagRepository } from '@cookbook/data-access/repositories';
import { Injectable, Module, OnApplicationShutdown } from '@nestjs/common';
import { TagsController } from './tags.controller.js';
import { TagsService } from './tags.service.js';

@Injectable()
class ManagedTagRepository
  extends TagRepository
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
  controllers: [TagsController],
  providers: [
    TagsService,
    { provide: TagRepository, useClass: ManagedTagRepository },
  ],
  exports: [TagRepository],
})
export class TagsModule {}
