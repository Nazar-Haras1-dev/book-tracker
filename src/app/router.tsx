import type { ComponentType } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router';
import { Loader } from '../shared/ui/StateViews';
import { Layout } from './Layout';
import { RouteError } from './RouteError';

const page = (load: () => Promise<{ default: ComponentType }>): RouteObject['lazy'] =>
  async () => ({ Component: (await load()).default });

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: Layout,
    ErrorBoundary: RouteError,
    HydrateFallback: () => <Loader />,
    children: [
      {
        ErrorBoundary: RouteError,
        children: [
          { index: true, lazy: page(() => import('../pages/CatalogPage')) },
          { path: 'books/:bookId', lazy: page(() => import('../pages/BookDetailsPage')) },
          { path: 'authors/:authorId', lazy: page(() => import('../pages/AuthorPage')) },
          { path: 'library', lazy: page(() => import('../pages/LibraryPage')) },
          { path: 'settings', lazy: page(() => import('../pages/SettingsPage')) },
          { path: '*', lazy: page(() => import('../pages/NotFoundPage')) },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL });