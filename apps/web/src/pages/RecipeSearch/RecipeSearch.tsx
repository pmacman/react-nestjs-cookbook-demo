import type { PagedResult, RecipeDto } from '@cookbook/data-access/models';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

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
      {!isPending &&
        !error &&
        recipes &&
        (recipes.length === 0 ? (
          <p>No recipes found.</p>
        ) : (
          <ul>
            {recipes.map((recipe) => (
              <li key={recipe.id}>
                <article>
                  <h2>
                    <Link to={`/recipe/${recipe.id}`}>{recipe.name}</Link>
                  </h2>
                  {recipe.imageId !== null && (
                    <img
                      src={`/api/media/${recipe.imageId}/content`}
                      width="150"
                      alt={recipe.name}
                    />
                  )}
                  <p>
                    {recipe.cuisine} · {recipe.mealTypes.join(', ')}
                  </p>
                  <dl>
                    <dt>Prep time</dt>
                    <dd>{recipe.prepTimeMinutes} minutes</dd>
                    <dt>Cook time</dt>
                    <dd>{recipe.cookTimeMinutes} minutes</dd>
                    <dt>Servings</dt>
                    <dd>{recipe.servings}</dd>
                    <dt>Difficulty</dt>
                    <dd>{recipe.difficulty}</dd>
                    <dt>Calories per serving</dt>
                    <dd>{recipe.caloriesPerServing}</dd>
                    <dt>Rating</dt>
                    <dd>{recipe.rating === null ? 'Not rated' : recipe.rating}</dd>
                    <dt>Reviews</dt>
                    <dd>{recipe.reviewCount}</dd>
                  </dl>
                </article>
              </li>
            ))}
          </ul>
        ))}
    </div>
  );
}

export default RecipeSearch;
