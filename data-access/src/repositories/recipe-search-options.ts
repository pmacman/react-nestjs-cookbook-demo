export interface RecipeSearchOptions {
  difficultyId?: number;
  cuisineId?: number;
  mealTypeIds?: number[];
  minRating?: number;
  name?: string;
  ingredients?: string;
  /** Number of matching recipes to skip (defaults to 0). */
  offset?: number;
  /** Maximum number of matching recipes to return. */
  limit?: number;
}
