import { createBrowserRouter } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import HomePage from '../pages/HomePage';
import ScenariosPage from '../pages/ScenariosPage';
import NotFoundPage from '../pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'scenarios',
        element: <ScenariosPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);