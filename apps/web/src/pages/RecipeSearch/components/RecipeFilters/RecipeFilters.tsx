import type { RecipeLookupDto } from '@cookbook/data-access/models';
import {
  Alert,
  Autocomplete,
  Rating,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import Button from '@mui/material/Button';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import type { SearchFormValues } from '../../models/search-form-values';

interface RecipeFiltersProps {
  onSubmit: (values: SearchFormValues) => void;
}

function getSearchFormValues(searchParams: URLSearchParams): SearchFormValues {
  const getId = (name: string): number | null => {
    const value = searchParams.get(name);
    if (value === null || value.trim() === '') return null;
    const id = Number(value);
    return Number.isSafeInteger(id) ? id : null;
  };

  const parsedRating = getId('minRating');
  const minRating = ([1, 2, 3, 4, 5] as const).find((rating) => rating === parsedRating) ?? null;

  return {
    cuisineId: getId('cuisineId'),
    difficultyId: getId('difficultyId'),
    ingredients: searchParams.get('ingredients') ?? '',
    mealTypeIds: searchParams.getAll('mealTypeIds').map(Number).filter(Number.isSafeInteger),
    minRating,
    name: searchParams.get('name') ?? '',
  };
}

function RecipeFilters({ onSubmit }: RecipeFiltersProps) {
  const [searchParams] = useSearchParams();
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SearchFormValues>({
    defaultValues: getSearchFormValues(searchParams),
  });

  useEffect(() => {
    reset(getSearchFormValues(searchParams));
  }, [reset, searchParams]);

  const { data } = useQuery({
    queryKey: ['recipes', 'lookups'],
    staleTime: 1000 * 60 * 60, // 1 hour
    queryFn: async ({ signal }): Promise<RecipeLookupDto> => {
      const response = await fetch('/api/lookups', {
        signal,
      });

      if (!response.ok) {
        throw new Error(`Failed to load lookup data: ${response.status}`);
      }

      return (await response.json()) as RecipeLookupDto;
    },
  });

  const cuisines = [{ id: null, name: 'Any cuisine' }, ...(data?.cuisines ?? [])];

  const handleReset = () => {
    reset();
    onSubmit({
      cuisineId: null,
      difficultyId: null,
      ingredients: '',
      mealTypeIds: [],
      minRating: null,
      name: '',
    });
  };

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="form-layout">
      <div>
        <TextField {...register('name')} id="name" label="Recipe Name" variant="outlined" />

        {errors.name && <Alert severity="error">{errors.name.message}</Alert>}
      </div>

      <div>
        <TextField
          id="ingredients"
          label="Ingredients"
          variant="outlined"
          {...register('ingredients')}
        />

        {errors.ingredients && <Alert severity="error">{errors.ingredients.message}</Alert>}
      </div>

      <div className="filter-group">
        <Typography component="legend">Difficulty</Typography>
        <Controller
          name="difficultyId"
          control={control}
          render={({ field }) => (
            <ToggleButtonGroup
              exclusive
              value={field.value}
              onChange={(_, value: number | null) => field.onChange(value)}
              onBlur={field.onBlur}
              aria-label="Difficulty"
            >
              {data?.difficulties.map((difficulty) => (
                <ToggleButton
                  key={difficulty.id}
                  value={difficulty.id}
                  aria-label={difficulty.name}
                >
                  {difficulty.name}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          )}
        />
      </div>

      <div className="filter-group">
        <Typography component="legend">Minimum Rating</Typography>
        <Controller
          name="minRating"
          control={control}
          render={({ field }) => (
            <Rating
              name={field.name}
              value={field.value}
              onChange={(_, value) => field.onChange(value)}
              onBlur={field.onBlur}
            />
          )}
        />
      </div>

      <div className="filter-group">
        <Typography component="legend">Meal types</Typography>
        <Controller
          name="mealTypeIds"
          control={control}
          render={({ field }) => (
            <ToggleButtonGroup
              value={field.value}
              onChange={(_, value: number[]) => field.onChange(value)}
              onBlur={field.onBlur}
              aria-label="Meal types"
            >
              {data?.mealTypes.map((mealType) => (
                <ToggleButton key={mealType.id} value={mealType.id}>
                  {mealType.name}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          )}
        />
      </div>

      <div>
        <Controller
          name="cuisineId"
          control={control}
          render={({ field }) => (
            <Autocomplete
              options={cuisines}
              getOptionLabel={(option) => option.name}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              value={cuisines.find((c) => c.id === field.value) ?? null}
              onChange={(_, value) => field.onChange(value?.id ?? null)}
              onBlur={field.onBlur}
              renderInput={(params) => (
                <TextField {...params} label="Cuisine" inputRef={field.ref} />
              )}
            />
          )}
        />
      </div>

      <div className="form-actions">
        <Button type="submit" variant="contained" color="primary">
          Search
        </Button>
        <Button type="button" variant="outlined" onClick={handleReset}>
          Reset
        </Button>
      </div>
    </form>
  );
}

export default RecipeFilters;
