// SPDX-License-Identifier: Apache-2.0
// Button that reopens the analytics consent question.
'use client';

import { setAnalyticsChoice } from './analytics-choice';

/** Forgets the earlier answer, which stops tracking and shows the question again. */
export function AnalyticsChoiceButton() {
  return <button type="button" onClick={() => setAnalyticsChoice('unset')} className="underline">Change my analytics choice</button>;
}
