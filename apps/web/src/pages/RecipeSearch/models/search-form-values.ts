export type SearchFormValues = {
  cuisineId: number | null;
  difficultyId: number | null;
  ingredients: string;
  mealTypeIds: number[];
  minRating: 1 | 2 | 3 | 4 | 5 | null;
  name: string;
};
