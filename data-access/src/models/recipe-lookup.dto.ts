import type { LookupDto } from './lookup.dto.js';

export interface RecipeLookupsDto {
  difficulties: LookupDto[];
  cuisines: LookupDto[];
  mealTypes: LookupDto[];
}
