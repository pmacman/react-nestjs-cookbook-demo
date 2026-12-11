import type { PagedResult, RecipeDto } from '@cookbook/data-access/models';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Pagination from '@mui/material/Pagination';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import RecipeSearchResults from './components/RecipeSearchResults/RecipeSearchResults';

const PAGE_SIZE = 10;

function RecipeSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page') ?? '1');

  function handleChange(_: React.ChangeEvent<unknown>, value: number) {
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
          <RecipeSearchResults recipes={data.results} />

          {data.totalPages > 1 && (
            <Pagination
              count={data.totalPages}
              page={page}
              onChange={handleChange}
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
