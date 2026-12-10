import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CuisinesModule } from './cuisines/cuisines.module.js';
import { DifficultiesModule } from './difficulties/difficulties.module.js';
import { MealTypesModule } from './meal-types/meal-types.module.js';
import { MediaModule } from './media/media.module.js';
import { RecipesModule } from './recipes/recipes.module.js';
import { TagsModule } from './tags/tags.module.js';
import { LookupsModule } from './lookups/lookups.module.js';

@Module({
  imports: [CuisinesModule, DifficultiesModule, MealTypesModule, MediaModule, RecipesModule, TagsModule, LookupsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
