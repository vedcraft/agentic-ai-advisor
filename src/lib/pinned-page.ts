// SPDX-License-Identifier: Apache-2.0
// Below md a workspace scrolls as one page under a pinned bar: [data-pinned-bar], then [data-pinned-content].
import { useLayoutEffect, type RefObject } from 'react';

/** When `view` changes, start its content at the top without bringing a scrolled-away header back, and centre the current item in the bar. */
export function usePinnedPage(page: RefObject<HTMLElement | null>, view: unknown) {
  useLayoutEffect(() => {
    const scroller = page.current;
    const bar = scroller?.querySelector<HTMLElement>('[data-pinned-bar]');
    const content = scroller?.querySelector<HTMLElement>('[data-pinned-content]');
    if (!scroller || !bar || !content) return;
    const pinnedAt = content.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - bar.offsetHeight;
    scroller.scrollTo({ top: Math.min(scroller.scrollTop, pinnedAt) });
    const item = bar.querySelector<HTMLElement>('[aria-current]');
    const strip = item?.closest<HTMLElement>('[data-pinned-strip]');
    if (item && strip) strip.scrollBy({ left: item.getBoundingClientRect().left - strip.getBoundingClientRect().left - (strip.clientWidth - item.offsetWidth) / 2 });
  }, [page, view]);
}
