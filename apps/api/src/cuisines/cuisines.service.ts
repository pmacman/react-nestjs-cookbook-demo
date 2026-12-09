import { CuisineRepository } from '@cookbook/data-access';
import { Inject, Injectable } from '@nestjs/common';
import { toNamedItemDto, type NamedItemDto } from '../models/named-item.dto.js';

@Injectable()
export class CuisinesService {
  constructor(
    @Inject(CuisineRepository)
    private readonly cuisineRepository: CuisineRepository,
  ) {}

  async findAll(): Promise<NamedItemDto[]> {
    return (await this.cuisineRepository.findAll()).map(toNamedItemDto);
  }
}
