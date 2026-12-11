import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RecipeSearch from './RecipeSearch';

const recipe = {
  id: 1,
  name: 'Pizza',
  imageId: null,
  cuisine: 'Italian',
  mealTypes: ['Dinner'],
  prepTimeMinutes: 10,
  cookTimeMinutes: 20,
  servings: 2,
  difficulty: 'Easy',
  caloriesPerServing: 500,
  rating: 4,
  reviewCount: 1,
};

function renderSearch(initialEntry = '/') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <RecipeSearch />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('RecipeSearch', () => {
  it('sends filters, preserves them across pages, and resets the page on search', async () => {
    const user = userEvent.setup();
    const requests: URLSearchParams[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string) => {
        if (input === '/api/lookups') {
          return Promise.resolve(
            Response.json({
              cuisines: [],
              difficulties: [{ id: 3, name: 'Easy' }],
              mealTypes: [
                { id: 1, name: 'Lunch' },
                { id: 2, name: 'Dinner' },
              ],
            }),
          );
        }
        const params = new URL(input, 'http://localhost').searchParams;
        requests.push(params);
        return Promise.resolve(
          Response.json({
            count: 20,
            page: Number(params.get('offset')) / 10 + 1,
            results: [{ ...recipe, name: params.get('name') ?? 'All recipes' }],
            totalPages: 2,
            hasNext: params.get('offset') === '0',
            hasPrevious: params.get('offset') !== '0',
          }),
        );
      }),
    );

    renderSearch();
    expect(await screen.findByRole('link', { name: 'All recipes' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('Recipe Name'), ' pizza ');
    await user.type(screen.getByLabelText('Ingredients'), ' cheese ');
    await user.click(await screen.findByRole('button', { name: 'Easy' }));
    await user.click(screen.getByRole('button', { name: 'Lunch' }));
    await user.click(screen.getByRole('button', { name: 'Dinner' }));
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('link', { name: 'pizza' })).toBeInTheDocument();
    expect(Object.fromEntries(requests.at(-1)!)).toMatchObject({
      name: 'pizza',
      ingredients: 'cheese',
      difficultyId: '3',
      offset: '0',
      limit: '10',
    });
    expect(requests.at(-1)!.getAll('mealTypeIds')).toEqual(['1', '2']);

    await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
    await waitFor(() => expect(requests.at(-1)!.get('offset')).toBe('10'));
    expect(requests.at(-1)!.getAll('mealTypeIds')).toEqual(['1', '2']);
    expect(requests.at(-1)!.get('name')).toBe('pizza');
    expect(requests.at(-1)!.has('page')).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Search' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'page 1' })).toHaveAttribute(
        'aria-current',
        'page',
      ),
    );
  });

  it('uses filters from the URL and keeps the form available after an error', async () => {
    const user = userEvent.setup();
    const requests: URLSearchParams[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string) => {
        if (input === '/api/lookups') {
          return Promise.resolve(
            Response.json({
              cuisines: [{ id: 3, name: 'Italian' }],
              difficulties: [{ id: 1, name: 'Easy' }],
              mealTypes: [
                { id: 2, name: 'Dinner' },
                { id: 4, name: 'Lunch' },
              ],
            }),
          );
        }
        requests.push(new URL(input, 'http://localhost').searchParams);
        if (requests.length === 1) return Promise.resolve(new Response(null, { status: 500 }));
        return Promise.resolve(
          Response.json({
            count: 1,
            page: 1,
            results: [recipe],
            totalPages: 1,
            hasNext: false,
            hasPrevious: false,
          }),
        );
      }),
    );

    renderSearch(
      '/?name=soup&ingredients=chicken&cuisineId=3&difficultyId=1&minRating=4&mealTypeIds=2&mealTypeIds=4&page=2',
    );
    expect(await screen.findByText('Failed to load recipes: 500')).toBeInTheDocument();
    expect(requests[0]!.get('name')).toBe('soup');
    expect(requests[0]!.get('ingredients')).toBe('chicken');
    expect(requests[0]!.get('cuisineId')).toBe('3');
    expect(requests[0]!.get('difficultyId')).toBe('1');
    expect(requests[0]!.get('minRating')).toBe('4');
    expect(requests[0]!.getAll('mealTypeIds')).toEqual(['2', '4']);
    expect(requests[0]!.get('offset')).toBe('10');
    expect(screen.getByLabelText('Recipe Name')).toHaveValue('soup');
    expect(screen.getByLabelText('Ingredients')).toHaveValue('chicken');
    expect(screen.getByRole('combobox')).toHaveValue('Italian');
    expect(screen.getByRole('button', { name: 'Easy' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Dinner' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Lunch' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('radio', { name: '4 Stars' })).toBeChecked();
    await user.type(screen.getByLabelText('Recipe Name'), 'Pizza');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(await screen.findByRole('link', { name: 'Pizza' })).toBeInTheDocument();
    expect(requests.at(-1)!.get('offset')).toBe('0');
  });
});
