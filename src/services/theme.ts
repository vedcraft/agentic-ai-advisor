// SPDX-License-Identifier: Apache-2.0
// Reads and applies the light or dark theme.
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'vedcraft-theme';

export function getStoredTheme(storage: Pick<Storage, 'getItem'> | null): Theme {
  return storage?.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
}

export function applyTheme(theme: Theme, root: Pick<HTMLElement, 'dataset'>): void {
  root.dataset.theme = theme;
}
