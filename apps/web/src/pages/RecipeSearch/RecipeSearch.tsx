import type { PagedResult, RecipeDto } from '@cookbook/data-access/models';
import Pagination from '@mui/material/Pagination';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';

const PAGE_SIZE = 10;

function RecipeSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page') ?? '1');

  function handleChange(_: React.ChangeEvent<unknown>, value: number) {
    setSearchParams((params) => {
      const next = new URLSearchParams(params);
      next.set('page', String(value));
      return next;
    });
  }

  const { data, error, isPending, isPlaceholderData } = useQuery({
    queryKey: ['recipes', 'search', { limit: PAGE_SIZE, page }],
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }): Promise<PagedResult<RecipeDto>> => {
      const offset = (page - 1) * PAGE_SIZE;
      const response = await fetch(`/api/recipes/search?limit=${PAGE_SIZE}&offset=${offset}`, {
        signal,
      });

      if (!response.ok) {
        throw new Error(`Failed to load recipes: ${response.status}`);
      }

      return (await response.json()) as PagedResult<RecipeDto>;
    },
  });

  return (
    <div>
      <h1>Recipes</h1>
      {isPending && <p>Loading recipes...</p>}
      {error && <p role="alert">{error.message}</p>}
      {!isPending &&
        !error &&
        data &&
        (data.results.length === 0 ? (
          <p>No recipes found.</p>
        ) : (
          <ul>
            {data.results.map((recipe) => (
              <li key={recipe.id}>
                <article>
                  <h2>
                    <Link to={`/recipe/${recipe.id}`} state={{ fromSearch: true }}>
                      {recipe.name}
                    </Link>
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
                    {recipe.cookTimeMinutes !== 0 && (
                      <>
                        <dt>Cook time</dt>
                        <dd>{recipe.cookTimeMinutes} minutes</dd>
                      </>
                    )}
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

      {data && data.totalPages > 1 && (
        <Pagination
          count={data.totalPages}
          page={page}
          onChange={handleChange}
          disabled={isPlaceholderData}
          color="primary"
        />
      )}
    </div>
  );
}

export default RecipeSearch;
