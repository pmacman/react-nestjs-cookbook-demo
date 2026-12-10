import type { NamedItemDto } from '@cookbook/data-access/models';
import { Controller, Get, Inject } from '@nestjs/common';
import { DifficultiesService } from './difficulties.service.js';

@Controller('difficulties')
export class DifficultiesController {
  constructor(
    @Inject(DifficultiesService)
    private readonly difficultiesService: DifficultiesService,
  ) {}

  @Get()
  findAll(): Promise<NamedItemDto[]> {
    return this.difficultiesService.findAll();
  }
}
