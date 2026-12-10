/* eslint-disable @typescript-eslint/no-unsafe-return */
import { NotFoundPage } from '@/pages/NotFound';
import type { RecipeDetailDto } from '@cookbook/data-access/models';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

function RecipeDetail() {
  const { id } = useParams();
  const {
    data: recipe,
    error,
    isPending,
  } = useQuery({
    queryKey: ['recipe', id],
    enabled: Boolean(id),
    queryFn: async ({ signal }): Promise<RecipeDetailDto | null> => {
      if (!id) throw new Error('Recipe ID is required.');

      const response = await fetch(`/api/recipes/${encodeURIComponent(id)}`, { signal });

      if (response.status === 404) return null;
      if (!response.ok) {
        throw new Error(`Failed to load recipe: ${response.status}`);
      }

      return response.json();
    },
  });

  if (!id || recipe === null) {
    return <NotFoundPage status={404} message="Recipe not found." />;
  }

  return (
    <div>
      <h1>Recipe</h1>
      {isPending && <p>Loading recipe...</p>}
      {error && <p role="alert">{error.message}</p>}
      {!isPending && !error && <pre>{JSON.stringify(recipe, null, 2)}</pre>}
    </div>
  );
}

export default RecipeDetail;
