import { usePreferencesStore, type Theme } from '@/stores/preferencesStore';

const apply = (theme: Theme) => document.documentElement.classList.toggle('dark', theme === 'dark');

/**
 * Keeps the theme class on <html>, so that every screen, the page background and portals
 * (dialogs, menus) read the same variables. Returns the unsubscribe function.
 */
export function syncTheme() {
  apply(usePreferencesStore.getState().theme);
  return usePreferencesStore.subscribe((state) => apply(state.theme));
}
