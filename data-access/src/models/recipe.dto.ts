export interface RecipeDto {
  id: number;
  name: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: string;
  cuisine: string;
  mealTypes: string[];
  caloriesPerServing: number;
  imageId: number | null;
  rating: number | null;
  reviewCount: number;
}

export interface RecipeDetailDto extends RecipeDto {
  ingredients: string[];
  instructions: string[];
}
