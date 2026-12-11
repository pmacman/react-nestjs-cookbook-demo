import type { PagedResult, RecipeDto } from '@cookbook/data-access/models';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Pagination from '@mui/material/Pagination';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import RecipeFilters from './components/RecipeFilters';
import RecipeSearchResults from './components/RecipeSearchResults';
import type { SearchFormValues } from './models/search-form-values';

const PAGE_SIZE = 10;

function RecipeSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page') ?? '1');

  function handlePageChange(_: React.ChangeEvent<unknown>, value: number) {
    setSearchParams((params) => {
      const next = new URLSearchParams(params);

      if (value === 1) {
        next.delete('page');
      } else {
        next.set('page', String(value));
      }

      return next;
    });
  }

  function handleSearch(values: SearchFormValues) {
    const params = new URLSearchParams();

    if (values.cuisineId !== null) {
      params.set('cuisineId', String(values.cuisineId));
    }

    if (values.difficultyId !== null) {
      params.set('difficultyId', String(values.difficultyId));
    }

    if (values.minRating !== null) {
      params.set('minRating', String(values.minRating));
    }

    if (values.name.trim()) {
      params.set('name', values.name.trim());
    }

    if (values.ingredients.trim()) {
      params.set('ingredients', values.ingredients.trim());
    }

    for (const id of values.mealTypeIds) {
      params.append('mealTypeIds', String(id));
    }

    console.log(params);

    setSearchParams(params);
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
    <>
      {isPending && <CircularProgress />}

      {error && <Alert severity="error">{error.message}</Alert>}

      {data && (
        <>
          <RecipeFilters onSubmit={handleSearch} />

          <RecipeSearchResults recipes={data.results} />

          {data.totalPages > 1 && (
            <Pagination
              count={data.totalPages}
              page={page}
              onChange={handlePageChange}
              disabled={isPlaceholderData}
              color="primary"
            />
          )}
        </>
      )}
    </>
  );
}

export default RecipeSearch;
