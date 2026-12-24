// רשימת הכתובות של האתר: איזה עמוד מוצג בכל כתובת ואילו עמודים מוגנים
import { createBrowserRouter } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import HomePage from '../pages/HomePage';
import ScenariosPage from '../pages/ScenariosPage';
import NotFoundPage from '../pages/NotFoundPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import PendingApprovalPage from '../pages/PendingApprovalPage';
import AdminPage from '../pages/AdminPage';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import ScenarioDetailsPage from '../pages/ScenarioDetailsPage';
import EditScenarioPage from '../pages/EditScenarioPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/pending-approval',
    element: <PendingApprovalPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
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
            path: 'scenarios/:id',
            element: <ScenarioDetailsPage />,
          },
          {
            path: 'scenarios/:id/edit',
            element: <EditScenarioPage />,
          },
          {
            element: <AdminRoute />,
            children: [
              {
                path: 'admin',
                element: <AdminPage />,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
