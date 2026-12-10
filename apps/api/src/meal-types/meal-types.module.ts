import { createDatabaseClient } from '@cookbook/data-access';
import { MealTypeRepository } from '@cookbook/data-access/repositories';
import { Injectable, Module, OnApplicationShutdown } from '@nestjs/common';
import { MealTypesController } from './meal-types.controller.js';
import { MealTypesService } from './meal-types.service.js';

@Injectable()
class ManagedMealTypeRepository
  extends MealTypeRepository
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
  controllers: [MealTypesController],
  providers: [
    MealTypesService,
    { provide: MealTypeRepository, useClass: ManagedMealTypeRepository },
  ],
  exports: [MealTypeRepository],
})
export class MealTypesModule {}
