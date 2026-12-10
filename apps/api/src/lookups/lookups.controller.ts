import { RecipeLookupsDto } from '@cookbook/data-access/models';
import { Controller, Get, Inject } from '@nestjs/common';
import { LookupsService } from './lookups.service.js';

@Controller('lookups')
export class LookupsController {
  constructor(
    @Inject(LookupsService)
    private readonly lookupsService: LookupsService,
  ) {}

  @Get()
  findAll(): Promise<RecipeLookupsDto> {
    return this.lookupsService.getLookups();
  }
}
