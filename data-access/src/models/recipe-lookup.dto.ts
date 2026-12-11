import type { LookupDto } from './lookup.dto.js';

export interface RecipeLookupDto {
  difficulties: LookupDto[];
  cuisines: LookupDto[];
  mealTypes: LookupDto[];
}
