import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RecipeDetail from './RecipeDetail';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderRecipe() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { gcTime: 0, retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/recipe/42']}>
        <Routes>
          <Route path="/recipe/:id" element={<RecipeDetail />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Recipe Detail', () => {
  it('loads the recipe for the path ID and displays its details and image', async () => {
    const recipe = {
      id: 42,
      name: 'Pasta',
      prepTimeMinutes: 10,
      cookTimeMinutes: 20,
      servings: 2,
      difficulty: 'Easy',
      cuisine: 'Italian',
      mealTypes: ['Dinner'],
      caloriesPerServing: 450,
      imageId: 7,
      rating: 4.5,
      reviewCount: 12,
      ingredients: ['Pasta', 'Tomato sauce'],
      instructions: ['Boil pasta', 'Add sauce'],
    };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify(recipe), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    renderRecipe();

    expect(await screen.findByRole('heading', { name: 'Pasta' })).toBeVisible();
    expect(screen.getByText('Tomato sauce')).toBeVisible();
    expect(screen.getByText('Boil pasta')).toBeVisible();
    expect(screen.getByRole('img', { name: 'Pasta' })).toHaveAttribute(
      'src',
      '/api/media/7/content',
    );
    const [url, options] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('/api/recipes/42');
    expect(options?.signal).toBeInstanceOf(AbortSignal);
  });

  it('displays the 404 page when the recipe is not found', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 404 })),
    );

    renderRecipe();

    expect(await screen.findByRole('heading', { name: '404' })).toBeVisible();
  });

  it('aborts the request when unmounted', () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(() => new Promise<Response>(() => {}));
    vi.stubGlobal('fetch', fetchMock);

    const { unmount } = renderRecipe();
    const signal = fetchMock.mock.calls[0]?.[1]?.signal;

    expect(signal).toBeInstanceOf(AbortSignal);
    unmount();
    expect(signal?.aborted).toBe(true);
  });
});
