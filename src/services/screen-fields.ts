// SPDX-License-Identifier: Apache-2.0
// Form fields a screen offers to the assistant: what the model is told, and which proposed values are accepted.

export type ScreenField = {
  id: string;
  label: string;
  value: string | number | string[];
  options?: readonly string[];
  /** The value is a list; a proposal gives the whole new list. */
  multiple?: boolean;
  /** A list may also hold entries that are not among the options. */
  custom?: boolean;
  min?: number;
  max?: number;
  set: (value: never) => void;
};

export type Change = { field: string; value: string };
export type PlannedChange = { id: string; label: string; from: string; to: string; apply: () => void } | { id: string; label: string; error: string };

const show = (value: ScreenField['value']) => Array.isArray(value) ? value.join('; ') : String(value);

export function describeFields(fields: ScreenField[]): string {
  return fields.map((field) => {
    const rule = field.options
      ? `${field.multiple ? `list separated by ";"${field.custom ? ', own entries allowed' : ''}, from` : 'one of'}: ${field.options.join(' | ')}`
      : typeof field.value === 'number' ? `number ${field.min} to ${field.max}` : 'text';
    return `${field.id} (${field.label}), ${rule}. Current: ${show(field.value).replace(/\s+/g, ' ').slice(0, 300) || 'empty'}`;
  }).join('\n');
}

const match = (options: readonly string[], text: string) => options.find((option) => option.toLowerCase() === text.toLowerCase());

/** The value to store, or why the proposal cannot be used. */
function parse(field: ScreenField, text: string): { value: ScreenField['value'] } | { error: string } {
  if (field.multiple) {
    const items = text.split(';').map((item) => item.trim()).filter(Boolean);
    const unknown = field.custom ? [] : items.filter((item) => !match(field.options ?? [], item));
    if (unknown.length) return { error: 'Not an option: ' + unknown.join(', ') };
    return { value: [...new Set(items.map((item) => match(field.options ?? [], item) ?? item))] };
  }
  if (field.options) {
    const option = match(field.options, text.trim());
    return option === undefined ? { error: 'Not an option: ' + text } : { value: option };
  }
  if (typeof field.value === 'number') {
    const number = Number(text.replace(/[,\s]/g, ''));
    const inRange = text.trim() !== '' && number >= (field.min ?? -Infinity) && number <= (field.max ?? Infinity);
    return inRange ? { value: number } : { error: `Needs a number from ${field.min} to ${field.max}` };
  }
  return text.trim() ? { value: text.trim().slice(0, 4000) } : { error: 'Empty value' };
}

export function planChanges(fields: ScreenField[], changes: Array<Partial<Change> | undefined>): PlannedChange[] {
  // The model's arguments arrive while still streaming, so any part may be missing.
  return changes.flatMap((change): PlannedChange[] => {
    if (!change?.field || typeof change.value !== 'string') return [];
    const field = fields.find((item) => item.id === change.field);
    if (!field) return [{ id: change.field, label: change.field, error: 'Not on this screen' }];
    const parsed = parse(field, change.value);
    if ('error' in parsed) return [{ id: field.id, label: field.label, error: parsed.error }];
    return [{ id: field.id, label: field.label, from: show(field.value), to: show(parsed.value), apply: () => field.set(parsed.value as never) }];
  });
}

/** For stores that only toggle one entry at a time: flip what differs between the two lists. */
export function toggleTo(current: string[], next: string[], toggle: (item: string) => void) {
  for (const item of new Set([...current, ...next])) if (current.includes(item) !== next.includes(item)) toggle(item);
}
