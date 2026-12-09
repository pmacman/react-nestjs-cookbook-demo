import { Controller, Get, Inject } from '@nestjs/common';
import type { NamedItemDto } from '../models/named-item.dto.js';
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
