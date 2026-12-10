import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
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
      <RecipeSearch />
    </QueryClientProvider>,
  );
}

describe('Recipes', () => {
  it('loads the first 10 search results and displays them as JSON', async () => {
    const recipes = [
      { id: 1, name: 'Pasta' },
      { id: 2, name: 'Soup' },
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
    expect(
      await screen.findByText(JSON.stringify(recipes, null, 2), {
        normalizer: (text) => text,
      }),
    ).toBeVisible();
    const [url, options] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('/api/recipes/search?limit=10');
    expect(options?.signal).toBeInstanceOf(AbortSignal);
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
