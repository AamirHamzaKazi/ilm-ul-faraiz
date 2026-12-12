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

export function useIlfTheme(): IlfTheme {
  return useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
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
  const theme = useIlfTheme();
  const isLight = theme === 'light';
  const nextTheme: IlfTheme = isLight ? 'dark' : 'light';

  return (
    <button
      type="button"
      onClick={() => applyTheme(nextTheme)}
      aria-label={
        isLight
          ? 'Switch to Midnight Navy dark theme'
          : 'Switch to Soft Ivory light theme'
      }
      aria-pressed={isLight}
      title={isLight ? 'Switch to Midnight Navy theme' : 'Switch to Ivory theme'}
      className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-ilf-olive/35 bg-ilf-deep/70 px-3.5 text-xs font-medium text-ilf-ivory transition-all duration-150 hover:border-ilf-gold/70 hover:bg-ilf-gold/10 hover:text-ilf-gold active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ilf-gold"
    >
      {isLight ? (
        <Moon className="size-3.5 shrink-0 text-ilf-gold" aria-hidden="true" />
      ) : (
        <Sun className="size-3.5 shrink-0 text-ilf-gold" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">
        {isLight ? 'Midnight' : 'Ivory'}
      </span>
    </button>
  );
}
