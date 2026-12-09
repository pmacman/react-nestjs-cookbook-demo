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

export function toRecipeDto(recipe: RecipeDto): RecipeDto {
  return {
    id: recipe.id,
    name: recipe.name,
    prepTimeMinutes: recipe.prepTimeMinutes,
    cookTimeMinutes: recipe.cookTimeMinutes,
    servings: recipe.servings,
    difficulty: recipe.difficulty,
    cuisine: recipe.cuisine,
    mealTypes: recipe.mealTypes,
    caloriesPerServing: recipe.caloriesPerServing,
    imageId: recipe.imageId,
    rating: recipe.rating,
    reviewCount: recipe.reviewCount,
  };
}

export function toRecipeDetailDto(recipe: RecipeDetailDto): RecipeDetailDto {
  return {
    ...toRecipeDto(recipe),
    ingredients: recipe.ingredients,
    instructions: recipe.instructions,
  };
}
