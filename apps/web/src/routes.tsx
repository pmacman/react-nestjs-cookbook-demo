import NotFound from '@/pages/NotFound';
import Recipe from '@/pages/Recipe';
import RecipeSearch from '@/pages/RecipeSearch';
import { createBrowserRouter } from 'react-router-dom';
import App from './App';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    errorElement: <NotFound />,
    children: [
      {
        index: true,
        element: <RecipeSearch />,
      },
      {
        path: 'recipe/:id',
        element: <Recipe />,
      },
    ],
  },
]);
