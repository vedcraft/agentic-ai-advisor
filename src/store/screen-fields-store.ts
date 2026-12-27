// SPDX-License-Identifier: Apache-2.0
import { useEffect, useId } from 'react';
import { create } from 'zustand';
import type { ScreenField } from '@/services/screen-fields';

// The chat panel sits beside the screen, not around it, so screens publish their fields here.
export const useScreenFieldsStore = create<{ screens: Record<string, ScreenField[]> }>(() => ({ screens: {} }));

export const screenFields = (screens: Record<string, ScreenField[]>) => [...new Map(Object.values(screens).flat().map((field) => [field.id, field])).values()];

/** Call from a screen to let the assistant fill its fields, after the user approves. */
export function useScreenFields(fields: ScreenField[]) {
  const key = useId();
  useEffect(() => { useScreenFieldsStore.setState((state) => ({ screens: { ...state.screens, [key]: fields } })); });
  useEffect(() => () => useScreenFieldsStore.setState((state) => {
    const screens = { ...state.screens };
    delete screens[key];
    return { screens };
  }), [key]);
}
