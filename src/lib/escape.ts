// SPDX-License-Identifier: Apache-2.0
/** Escape meant for the page: not already handled, and not typed in a field or a dialog. A checkbox keeps focus after a click but takes no text. */
export function isPageEscape(event: KeyboardEvent): boolean {
  return event.key === 'Escape' && !event.defaultPrevented && !(event.target as Element | null)?.closest?.('input:not([type="checkbox"]), textarea, select, [role="dialog"], aside[aria-label="Factory guidance"]');
}
