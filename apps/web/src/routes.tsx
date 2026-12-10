import NotFound from '@/pages/NotFound';
import Recipe from '@/pages/RecipeDetail';
import Recipes from '@/pages/Recipes';
import { createBrowserRouter } from 'react-router-dom';
import Root from './root';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Root />,
    errorElement: <NotFound />,
    children: [
      {
        index: true,
        element: <Recipes />,
      },
      {
        path: 'recipe/:id',
        element: <Recipe />,
      },
    ],
  },
]);
