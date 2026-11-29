import { Suspense, useEffect, useLayoutEffect } from 'react';
import { NavLink, Outlet, ScrollRestoration, useNavigation } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { LIBRARY_STORAGE_KEY } from '../features/library/api/libraryRepository';
import { libraryKeys } from '../features/library/queries';
import { usePreferencesStore } from '../shared/store/preferencesStore';
import { Button } from '../shared/ui/Button';
import { Loader } from '../shared/ui/StateViews';
import { Toaster } from '../shared/ui/Toaster';

const LINKS = [
  { to: '/', label: 'Каталог' },
  { to: '/library', label: 'Моя бібліотека' },
  { to: '/settings', label: 'Налаштування' },
];

export function Layout() {
  const theme = usePreferencesStore((s) => s.theme);
  const toggleTheme = usePreferencesStore((s) => s.toggleTheme);
  const navigation = useNavigation();
  const client = useQueryClient();

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === LIBRARY_STORAGE_KEY) {
        void client.invalidateQueries({ queryKey: libraryKeys.all });
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [client]);

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-indigo-600 focus:p-2 focus:text-white"
      >
        Перейти до вмісту
      </a>
      <header className="border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <span className="text-xl font-bold">Book Tracker</span>
          <nav aria-label="Головна навігація" className="flex grow flex-wrap gap-1">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <Button
            variant="secondary"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </Button>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-6">
        {navigation.state === 'loading' && <Loader label="Відкриваємо сторінку…" />}
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
      </main>
      <ScrollRestoration />
      <Toaster />
    </div>
  );
}
