import { RouteObject } from 'react-router-dom';

import AuthLayout from '@/layouts/AuthLayout';

import HomePage from '@/pages/Home';
import WelcomePage from '@/pages/Welcome';
import NotFoundPage from '@/pages/NotFound';

import Login from '@/containers/Auth/Login/Login';
import Register from '@/containers/Auth/Register/Register';

import PublicRoutes from '@/containers/PublicRoutes';
import PrivateRoutes from '@/containers/PrivateRoutes';

const privateRoutes: RouteObject[] = [
  {
    path: '/',
    element: <PrivateRoutes />,
    errorElement: <NotFoundPage />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
    ],
  },
];

const publicRoutes: RouteObject[] = [
  {
    path: '/',
    element: <PublicRoutes />,
    errorElement: <NotFoundPage />,

    children: [
      {
        path: 'welcome',
        element: <WelcomePage />,
      },
      {
        path: 'login',
        element: (
          <AuthLayout>
            <Login />
          </AuthLayout>
        ),
      },
      {
        path: 'register',
        element: (
          <AuthLayout>
            <Register />
          </AuthLayout>
        ),
      },
    ],
  },
];

const routes: RouteObject[] = [...privateRoutes, ...publicRoutes];

export default routes;
