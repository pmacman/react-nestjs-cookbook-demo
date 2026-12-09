import { Controller, Get, Inject } from '@nestjs/common';
import type { NamedItemDto } from '../models/named-item.dto.js';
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
