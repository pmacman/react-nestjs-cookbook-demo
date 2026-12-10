import { createDatabaseClient } from '@cookbook/data-access';
import { DifficultyRepository } from '@cookbook/data-access/repositories';
import { Injectable, Module, OnApplicationShutdown } from '@nestjs/common';
import { DifficultiesController } from './difficulties.controller.js';
import { DifficultiesService } from './difficulties.service.js';

@Injectable()
class ManagedDifficultyRepository
  extends DifficultyRepository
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
  controllers: [DifficultiesController],
  providers: [
    DifficultiesService,
    { provide: DifficultyRepository, useClass: ManagedDifficultyRepository },
  ],
  exports: [DifficultyRepository],
})
export class DifficultiesModule {}
