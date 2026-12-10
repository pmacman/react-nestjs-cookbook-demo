import { Module } from '@nestjs/common';

import { CuisinesModule } from '../cuisines/cuisines.module.js';
import { DifficultiesModule } from '../difficulties/difficulties.module.js';
import { MealTypesModule } from '../meal-types/meal-types.module.js';
import { TagsModule } from '../tags/tags.module.js';
import { LookupsController } from './lookups.controller.js';
import { LookupsService } from './lookups.service.js';

@Module({
  imports: [CuisinesModule, DifficultiesModule, MealTypesModule, TagsModule],
  controllers: [LookupsController],
  providers: [LookupsService],
})
export class LookupsModule {}
