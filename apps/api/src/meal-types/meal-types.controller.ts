import type { NamedItemDto } from '@cookbook/data-access/models';
import { Controller, Get, Inject } from '@nestjs/common';
import { MealTypesService } from './meal-types.service.js';

@Controller('meal-types')
export class MealTypesController {
  constructor(
    @Inject(MealTypesService)
    private readonly mealTypesService: MealTypesService,
  ) {}

  @Get()
  findAll(): Promise<NamedItemDto[]> {
    return this.mealTypesService.findAll();
  }
}
