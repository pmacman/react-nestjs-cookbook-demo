import { Controller, Get, Inject } from '@nestjs/common';
import type { NamedItemDto } from '../models/named-item.dto.js';
import { CuisinesService } from './cuisines.service.js';

@Controller('cuisines')
export class CuisinesController {
  constructor(
    @Inject(CuisinesService) private readonly cuisinesService: CuisinesService,
  ) {}

  @Get()
  findAll(): Promise<NamedItemDto[]> {
    return this.cuisinesService.findAll();
  }
}
