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

    if (values.cuisineId === null) {
      params.delete('cuisineId');
    } else {
      params.set('cuisineId', String(values.cuisineId));
    }

    if (values.cuisineId === null) {
      params.delete('cuisineId');
    } else {
      params.set('cuisineId', String(values.cuisineId));
    }

    if (values.difficultyId === null) {
      params.delete('difficultyId');
    } else {
      params.set('difficultyId', String(values.difficultyId));
    }

    if (values.minRating === null) {
      params.delete('minRating');
    } else {
      params.set('minRating', String(values.minRating));
    }

    if (values.name.trim() === '') {
      params.delete('name');
    } else {
      params.set('name', values.name.trim());
    }

    if (values.ingredients.trim() === '') {
      params.delete('ingredients');
    } else {
      params.set('ingredients', values.ingredients.trim());
    }

    if (values.mealTypeIds.length === 0) {
      params.delete('mealTypeIds');
    } else {
      for (const id of values.mealTypeIds) {
        params.append('mealTypeIds', String(id));
      }
    }

    setSearchParams(params);
  }

  const requestParams = new URLSearchParams(searchParams);
  requestParams.delete('page');
  requestParams.set('limit', String(PAGE_SIZE));
  requestParams.set('offset', String((page - 1) * PAGE_SIZE));
  const queryString = requestParams.toString();

  const { data, error, isPending, isPlaceholderData } = useQuery({
    queryKey: ['recipes', 'search', queryString],
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }): Promise<PagedResult<RecipeDto>> => {
      const response = await fetch(`/api/recipes/search?${queryString}`, {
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
      <RecipeFilters onSubmit={handleSearch} />

      {isPending && <CircularProgress />}

      {error && <Alert severity="error">{error.message}</Alert>}

      {data && (
        <>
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
