import { createDatabaseClient } from '@cookbook/data-access';
import { RecipeRepository } from '@cookbook/data-access/repositories';
import { Injectable, Module, OnApplicationShutdown } from '@nestjs/common';
import { RecipesController } from './recipes.controller.js';
import { RecipesService } from './recipes.service.js';

@Injectable()
class ManagedRecipeRepository
  extends RecipeRepository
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
  controllers: [RecipesController],
  providers: [
    RecipesService,
    { provide: RecipeRepository, useClass: ManagedRecipeRepository },
  ],
  exports: [RecipeRepository],
})
export class RecipesModule {}
