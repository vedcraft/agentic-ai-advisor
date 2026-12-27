// SPDX-License-Identifier: Apache-2.0
// Tests for the theme preference.
import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error Node's native TypeScript runner requires explicit .ts extensions.
import { applyTheme, getStoredTheme } from '../src/services/theme.ts';

test('defaults to light when storage is empty or invalid', () => {
  const storage = { getItem: () => 'sepia' } as Storage;
  assert.equal(getStoredTheme(storage), 'light');
});

test('restores a saved dark theme', () => {
  const storage = { getItem: () => 'dark' } as Storage;
  assert.equal(getStoredTheme(storage), 'dark');
});

test('applies theme to the document root', () => {
  const root = { dataset: {} as DOMStringMap } as HTMLElement;
  applyTheme('dark', root);
  assert.equal(root.dataset.theme, 'dark');
});
