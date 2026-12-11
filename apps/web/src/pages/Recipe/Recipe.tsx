/* eslint-disable @typescript-eslint/no-unsafe-return */
import { NotFoundPage } from '@/pages/NotFound';
import type { RecipeDetailDto } from '@cookbook/data-access/models';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Button from '@mui/material/Button';
import { useQuery } from '@tanstack/react-query';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

function Recipe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const state: unknown = location.state;

  const fromSearch =
    typeof state === 'object' &&
    state !== null &&
    'fromSearch' in state &&
    state.fromSearch === true;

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

  const backButton = fromSearch ? (
    <Button startIcon={<ArrowBackIcon />} onClick={() => void navigate(-1)}>
      Back
    </Button>
  ) : null;

  if (!id || recipe === null) {
    return <NotFoundPage status={404} message="Recipe not found." />;
  }

  return (
    <div>
      {isPending && <p>Loading recipe...</p>}

      {error && <p role="alert">{error.message}</p>}

      {!isPending && !error && recipe && (
        <article className="recipe-detail">
          {backButton}

          <h1>{recipe.name}</h1>

          {recipe.imageId !== null && (
            <img
              src={`/api/media/${recipe.imageId}/content`}
              style={{ maxWidth: '500px' }}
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

            {recipe.rating !== null && (
              <>
                <dt>Rating</dt>
                <dd>
                  {recipe.rating} ({recipe.reviewCount} reviews)
                </dd>
              </>
            )}
          </dl>

          <section>
            <h2>Ingredients</h2>

            <ul>
              {recipe.ingredients.map((ingredient, index) => (
                <li key={index}>{ingredient}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2>Instructions</h2>

            <ol>
              {recipe.instructions.map((instruction, index) => (
                <li key={index}>{instruction}</li>
              ))}
            </ol>
          </section>

          {backButton}
        </article>
      )}
    </div>
  );
}

export default Recipe;
