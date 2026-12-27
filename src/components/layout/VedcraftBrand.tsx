// SPDX-License-Identifier: Apache-2.0
import Image from 'next/image';
// Imported, not referenced by URL: src/proxy.ts redirects signed-out requests for
// other public files to /login, which would break the logo on the login page.
import logo from '../../../public/vedcraft-logo.png';

/** The vedcraft.com logo and two-tone wordmark, then the product name. `compact` drops text on small screens. */
export function VedcraftBrand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2 whitespace-nowrap font-[family-name:var(--font-heading)]">
      <Image src={logo} alt="" width={28} height={28} loading="eager" className="flex-none" />
      <span className={`${compact ? 'hidden min-[480px]:inline' : ''} text-lg font-bold`}>ved<span className="text-[var(--color-primary)]">craft</span></span>
      <span className={`${compact ? 'hidden md:inline' : ''} truncate border-l border-[var(--color-border)] pl-2 text-sm font-medium text-[var(--color-text-secondary)]`}>Agentic AI Advisor</span>
    </span>
  );
}
