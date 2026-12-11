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
import { Controller, useForm } from 'react-hook-form';
import type { SearchFormValues } from '../../models/search-form-values';

// Maps each form field to its React Hook Form validation rules.
// type ValidationRules<T extends FieldValues> = Partial<{
//   [K in Path<T>]: RegisterOptions<T, K>;
// }>;

interface RecipeFiltersProps {
  onSubmit: (values: SearchFormValues) => void;
}

function RecipeFilters({ onSubmit }: RecipeFiltersProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SearchFormValues>({
    defaultValues: {
      cuisineId: null,
      difficultyId: null,
      ingredients: '',
      mealTypeIds: [],
      minRating: null,
      name: '',
    },
  });

  // Optionally extract validation rules to a separate file (e.g., contactForm.validation.ts)
  // const validationRules = {
  //   recipeName: {
  //     required: 'Recipe name is required',
  //   },
  // } satisfies ValidationRules<SearchFormValues>;

  const { data, error, isPending } = useQuery({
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

  // const onSubmit: SubmitHandler<SearchFormValues> = (data) => {
  //   console.log('Submitted form data:', data);
  // };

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

      <div>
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

      <div>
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

      <div>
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

      {/* <pre>{JSON.stringify(data, null, 2)}</pre> */}

      <div>
        <Button type="submit" variant="contained" color="primary">
          Search
        </Button>
      </div>

      <div>
        <Button type="button" variant="contained" color="secondary" onClick={() => reset()}>
          Reset
        </Button>
      </div>
    </form>
  );
}

export default RecipeFilters;
