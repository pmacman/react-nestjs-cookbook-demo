import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { RecipeDto } from '@cookbook/data-access/models';
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RecipeSearch from './RecipeSearch';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderRecipes() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { gcTime: 0, retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <RecipeSearch />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Recipes', () => {
  it('loads the first 10 search results and displays recipe summaries', async () => {
    const recipes: RecipeDto[] = [
      {
        id: 1,
        name: 'Pasta',
        prepTimeMinutes: 10,
        cookTimeMinutes: 20,
        servings: 2,
        difficulty: 'Easy',
        cuisine: 'Italian',
        mealTypes: ['Lunch', 'Dinner'],
        caloriesPerServing: 450,
        imageId: 7,
        rating: 4.5,
        reviewCount: 12,
      },
      {
        id: 2,
        name: 'Soup',
        prepTimeMinutes: 5,
        cookTimeMinutes: 30,
        servings: 4,
        difficulty: 'Medium',
        cuisine: 'French',
        mealTypes: ['Lunch'],
        caloriesPerServing: 200,
        imageId: null,
        rating: null,
        reviewCount: 0,
      },
    ];
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          count: 2,
          page: 1,
          results: recipes,
          totalPages: 1,
          hasNext: false,
          hasPrevious: false,
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    renderRecipes();

    expect(screen.getByText('Loading recipes...')).toBeVisible();
    await screen.findByRole('link', { name: 'Pasta' });
    const [pastaSummary, soupSummary] = screen.getAllByRole('article');
    if (!pastaSummary || !soupSummary) throw new Error('Expected two recipe summaries');
    expect(within(pastaSummary).getByRole('link', { name: 'Pasta' })).toHaveAttribute(
      'href',
      '/recipe/1',
    );
    expect(within(pastaSummary).getByRole('img', { name: 'Pasta' })).toHaveAttribute(
      'src',
      '/api/media/7/content',
    );
    for (const text of [
      'Italian · Lunch, Dinner',
      '10 minutes',
      '20 minutes',
      '2',
      'Easy',
      '450',
      '4.5',
      '12',
    ]) {
      expect(within(pastaSummary).getByText(text)).toBeVisible();
    }
    expect(within(soupSummary).getByRole('link', { name: 'Soup' })).toHaveAttribute(
      'href',
      '/recipe/2',
    );
    expect(within(soupSummary).queryByRole('img')).not.toBeInTheDocument();
    expect(within(soupSummary).getByText('Not rated')).toBeVisible();
    expect(within(soupSummary).getByText('0')).toBeVisible();
    const [url, options] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('/api/recipes/search?limit=10');
    expect(options?.signal).toBeInstanceOf(AbortSignal);
  });

  it('shows a message when there are no results', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(JSON.stringify({ results: [] }), { status: 200 })),
    );

    renderRecipes();

    expect(await screen.findByText('No recipes found.')).toBeVisible();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('shows a request error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 500 })),
    );

    renderRecipes();

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load recipes: 500');
  });

  it('aborts the request when unmounted', () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(() => new Promise<Response>(() => {}));
    vi.stubGlobal('fetch', fetchMock);

    const { unmount } = renderRecipes();
    const signal = fetchMock.mock.calls[0]?.[1]?.signal;

    expect(signal).toBeInstanceOf(AbortSignal);
    unmount();
    expect(signal?.aborted).toBe(true);
  });
});
