import {
  toNamedItemDto,
  type NamedItemDto,
} from '@cookbook/data-access/models';
import { CuisineRepository } from '@cookbook/data-access/repositories';
import { Inject, Injectable } from '@nestjs/common';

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
