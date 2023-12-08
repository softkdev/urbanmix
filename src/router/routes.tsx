import { Navigate, RouteObject } from 'react-router-dom';

import NotFound from '@/pages/NotFound';

import HomePage from '@/pages/Home';
import MainLayout from '@/layouts/MainLayout';

import AuthPage from '@/containers/Auth/AuthPage';
import Login from '@/containers/Auth/Login/Login';
import Register from '@/containers/Auth/Register/Register';
import AuthGuardedOutlet from '@/containers/AuthGuardedOutlet/AuthGuardedOutlet';

const authRoutes: RouteObject[] = [
  {
    path: '/auth',
    // Auth layout without a navbar can be added here or inside the AuthPage component
    element: <AuthPage />,
    children: [
      {
        path: '*',
        element: <Navigate to="login" replace />,
        index: true,
      },
      {
        path: 'login',
        element: <Login />,
      },
      {
        path: 'register',
        element: <Register />,
      },
    ],
  },
];

const privateRoutes: RouteObject[] = [
  {
    path: '/',
    element: (
      // Main App layout with Nav Bar
      <MainLayout>
        <AuthGuardedOutlet />
      </MainLayout>
    ),
    errorElement: <NotFound />,
    children: [
      {
        path: '/dashboard',
        element: (
          // Main App layout with Nav Bar
          <MainLayout>
            <HomePage />
          </MainLayout>
        ),
      },
    ],
  },
];

const publicRoutes: RouteObject[] = [
  //  Public layout without a navbar can be added here
  {
    path: '/',
    element: (
      // Main App layout with Nav Bar
      <MainLayout>
        <HomePage />
      </MainLayout>
    ),
    errorElement: <NotFound />,
    children: [],
  },
];

const routes: RouteObject[] = [
  ...authRoutes,
  ...privateRoutes,
  ...publicRoutes,
];

export default routes;
