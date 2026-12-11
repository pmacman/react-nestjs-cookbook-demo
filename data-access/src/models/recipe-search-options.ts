export interface RecipeSearchOptions {
  cuisineId?: number;
  difficultyId?: number;
  ingredients?: string;
  mealTypeIds?: number[];
  minRating?: number;
  name?: string;
  /** Number of matching recipes to skip (defaults to 0). */
  offset?: number;
  /** Maximum number of matching recipes to return. */
  limit?: number;
}
