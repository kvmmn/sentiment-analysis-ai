import { safeStorage } from '@/lib/text';

const KEY = 'saintiment_theme';
export function initTheme() {
  document.documentElement.classList.remove('dark');
  try { safeStorage()?.setItem(KEY, 'light'); } catch { /* ignore */ }
}

export function ThemeToggle() {
  return null;
}
