// SPDX-License-Identifier: Apache-2.0
// Footnote that points to a section of /references, so screens do not list sources inline.
import Link from 'next/link';

export type ReferenceSection = 'maturity' | 'governance' | 'sandboxes' | 'prompts';

export function ReferenceNote({ section, children, className = '' }: { section: ReferenceSection; children: string; className?: string }) {
  return (
    <p className={`text-[12px] leading-[1.5] text-[var(--color-text-muted)] ${className}`}>
      {children}{' '}
      {/* A new tab keeps the reader's place in the workspace. */}
      <Link href={`/references#${section}`} target="_blank" className="font-semibold text-[var(--color-primary)] underline underline-offset-2">
        References<span className="sr-only"> (opens in a new tab)</span>
      </Link>
    </p>
  );
}
