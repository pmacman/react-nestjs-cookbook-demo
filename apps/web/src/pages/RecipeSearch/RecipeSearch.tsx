import type { PagedResult, RecipeDto } from '@cookbook/data-access/models';
import { useQuery } from '@tanstack/react-query';

function RecipeSearch() {
  const {
    data: recipes,
    error,
    isPending,
  } = useQuery({
    queryKey: ['recipes', 'search', { limit: 10 }],
    queryFn: async ({ signal }): Promise<RecipeDto[]> => {
      const response = await fetch('/api/recipes/search?limit=10', { signal });

      if (!response.ok) {
        throw new Error(`Failed to load recipes: ${response.status}`);
      }

      const page = (await response.json()) as PagedResult<RecipeDto>;
      return page.results;
    },
  });

  return (
    <div>
      <h1>Recipes</h1>
      {isPending && <p>Loading recipes...</p>}
      {error && <p role="alert">{error.message}</p>}
      {!isPending && !error && <pre>{JSON.stringify(recipes, null, 2)}</pre>}
    </div>
  );
}

export default RecipeSearch;
