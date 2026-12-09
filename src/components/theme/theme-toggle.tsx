'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';

export type IlfTheme = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'ilf-theme';
const THEME_EVENT = 'ilf-theme-change';

function getThemeSnapshot(): IlfTheme {
  if (typeof document === 'undefined') {
    return 'dark';
  }
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function getServerThemeSnapshot(): IlfTheme {
  return 'dark';
}

function subscribeTheme(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) {
      const next: IlfTheme = event.newValue === 'light' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      callback();
    }
  };
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener('storage', onStorage);
  };
}

function applyTheme(nextTheme: IlfTheme) {
  document.documentElement.dataset.theme = nextTheme;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch {
    // Ignore storage restrictions in private browsing modes.
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', nextTheme === 'light' ? '#F5F1E6' : '#1B2229');
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
  const isLight = theme === 'light';
  const nextTheme: IlfTheme = isLight ? 'dark' : 'light';

  return (
    <button
      type="button"
      onClick={() => applyTheme(nextTheme)}
      aria-label={
        isLight ? 'Switch to Midnight Navy dark theme' : 'Switch to Soft Ivory light theme'
      }
      aria-pressed={isLight}
      title={isLight ? 'Switch to Midnight Navy theme' : 'Switch to Ivory theme'}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-ilf-olive/50 bg-ilf-midnight/70 px-2.5 text-xs font-medium text-ilf-ivory transition-colors duration-150 hover:border-ilf-gold hover:text-ilf-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold sm:px-3"
    >
      {isLight ? (
        <Moon className="size-4 shrink-0 text-ilf-gold" aria-hidden="true" />
      ) : (
        <Sun className="size-4 shrink-0 text-ilf-gold" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">
        {isLight ? 'Midnight' : 'Ivory'}
      </span>
    </button>
  );
}
