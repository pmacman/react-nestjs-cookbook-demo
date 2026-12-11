import type { RecipeDto } from '@cookbook/data-access/models';
import { Link } from 'react-router-dom';

interface RecipeSearchResultsProps {
  recipes: RecipeDto[];
}

function RecipeSearchResults({ recipes }: RecipeSearchResultsProps) {
  return (
    <>
      <h1>Recipes</h1>

      <ul>
        {recipes.map((recipe) => (
          <li key={recipe.id}>
            <article>
              <h2>
                <Link to={`/recipe/${recipe.id}`} state={{ fromSearch: true }}>
                  {recipe.name}
                </Link>
              </h2>
              {recipe.imageId !== null && (
                <img src={`/api/media/${recipe.imageId}/content`} width="150" alt={recipe.name} />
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
    </>
  );
}

export default RecipeSearchResults;
