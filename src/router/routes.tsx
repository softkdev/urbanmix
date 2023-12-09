import { Navigate, RouteObject } from 'react-router-dom';

import MainLayout from '@/layouts/MainLayout';
import AuthLayout from '@/layouts/AuthLayout';

import HomePage from '@/pages/Home';
import WelcomePage from '@/pages/Welcome';
import NotFoundPage from '@/pages/NotFound';

import AuthPage from '@/containers/Auth/AuthPage';
import Login from '@/containers/Auth/Login/Login';
import Register from '@/containers/Auth/Register/Register';

import AuthGuardedOutlet from '@/containers/AuthGuardedOutlet/AuthGuardedOutlet';

const authRoutes: RouteObject[] = [
  {
    path: '/auth',
    // Auth layout without a navbar can be added here or inside the AuthPage component
    element: (
      <AuthLayout>
        <AuthPage />
      </AuthLayout>
    ),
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
    errorElement: <NotFoundPage />,
    children: [
      {
        index: true,
        element: (
          <HomePage />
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
      <WelcomePage />
    ),
    errorElement: <NotFoundPage />,
    children: [],
  },
];

const routes: RouteObject[] = [
  ...authRoutes,
  ...privateRoutes,
  ...publicRoutes,
];

export default routes;
