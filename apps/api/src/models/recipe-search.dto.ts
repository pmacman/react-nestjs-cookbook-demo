import { RecipeSearchOptions } from '@cookbook/data-access';
import { BadRequestException, PipeTransform } from '@nestjs/common';

// export interface RecipeSearchDto {
//   difficultyId?: number;
//   cuisineId?: number;
//   mealTypeIds?: number[];
//   minRating?: number;
//   name?: string;
//   ingredients?: string;
//   offset?: number;
//   limit?: number;
// }

function stringParam(
  query: Record<string, unknown>,
  key: string,
): string | undefined {
  const value = query[key];
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw new BadRequestException(`${key} must be a single string`);
  }
  return value;
}

function integerParam(
  value: unknown,
  key: string,
  nonNegative = false,
): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !/^-?\d+$/.test(value)) {
    throw new BadRequestException(`${key} must be an integer`);
  }
  const number = Number(value);
  if (!Number.isSafeInteger(number) || (nonNegative && number < 0)) {
    throw new BadRequestException(
      `${key} must be a ${nonNegative ? 'non-negative ' : ''}safe integer`,
    );
  }
  return number;
}

export class RecipeSearchPipe implements PipeTransform<
  Record<string, unknown>,
  RecipeSearchOptions
> {
  transform(query: Record<string, unknown>): RecipeSearchOptions {
    const minRating = stringParam(query, 'minRating');
    if (
      minRating !== undefined &&
      (!/^-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(minRating) ||
        !Number.isFinite(Number(minRating)))
    ) {
      throw new BadRequestException('minRating must be a finite number');
    }

    const mealTypeIds = query.mealTypeIds;
    return {
      difficultyId: integerParam(query.difficultyId, 'difficultyId'),
      cuisineId: integerParam(query.cuisineId, 'cuisineId'),
      mealTypeIds:
        mealTypeIds === undefined
          ? undefined
          : (Array.isArray(mealTypeIds) ? mealTypeIds : [mealTypeIds]).map(
              (value) => {
                const id = integerParam(value, 'mealTypeIds');
                if (id === undefined) {
                  throw new BadRequestException(
                    'mealTypeIds must contain integers',
                  );
                }
                return id;
              },
            ),
      minRating: minRating === undefined ? undefined : Number(minRating),
      name: stringParam(query, 'name'),
      ingredients: stringParam(query, 'ingredients'),
      offset: integerParam(query.offset, 'offset', true),
      limit: integerParam(query.limit, 'limit', true),
    };
  }
}
