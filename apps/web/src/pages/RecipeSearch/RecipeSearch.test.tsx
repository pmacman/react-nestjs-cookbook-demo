import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { RecipeDto } from '@cookbook/data-access/models';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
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
    expect(screen.getByText('Page 1 of 1')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    const [url, options] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('/api/recipes/search?limit=10&offset=0');
    expect(options?.signal).toBeInstanceOf(AbortSignal);
  });

  it('loads the next and previous pages', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const isSecondPage = url.includes('offset=10');
      return Promise.resolve(
        new Response(
          JSON.stringify({
            count: 20,
            page: isSecondPage ? 2 : 1,
            results: [
              {
                id: isSecondPage ? 11 : 1,
                name: isSecondPage ? 'Second page recipe' : 'First page recipe',
                prepTimeMinutes: 10,
                cookTimeMinutes: 20,
                servings: 2,
                difficulty: 'Easy',
                cuisine: 'Italian',
                mealTypes: ['Dinner'],
                caloriesPerServing: 450,
                imageId: null,
                rating: null,
                reviewCount: 0,
              },
            ],
            totalPages: 2,
            hasNext: !isSecondPage,
            hasPrevious: isSecondPage,
          }),
          { status: 200 },
        ),
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    renderRecipes();

    expect(await screen.findByRole('link', { name: 'First page recipe' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByRole('link', { name: 'Second page recipe' })).toBeVisible();
    expect(screen.getByText('Page 2 of 2')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/api/recipes/search?limit=10&offset=0',
      '/api/recipes/search?limit=10&offset=10',
    ]);

    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));

    expect(await screen.findByRole('link', { name: 'First page recipe' })).toBeVisible();
    expect(screen.getByText('Page 1 of 2')).toBeVisible();
  });

  it('shows a message when there are no results', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(
        new Response(
          JSON.stringify({
            count: 0,
            page: 1,
            results: [],
            totalPages: 1,
            hasNext: false,
            hasPrevious: false,
          }),
          { status: 200 },
        ),
      ),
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
