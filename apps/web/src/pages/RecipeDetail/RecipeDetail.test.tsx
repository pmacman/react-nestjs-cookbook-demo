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
  it('loads the recipe for the path ID and displays it as JSON', async () => {
    const recipe = { id: 42, name: 'Pasta' };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify(recipe), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    renderRecipe();

    expect(await screen.findByText(/"name": "Pasta"/)).toBeInTheDocument();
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
