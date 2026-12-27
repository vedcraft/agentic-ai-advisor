// SPDX-License-Identifier: Apache-2.0
// Imported by src/proxy.ts, so this module must not depend on next/headers.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { TERMS_VERSION } from './legal';
import { scopedId } from './scoped-id';

export const CONSENT_COOKIE = 'vc_terms';
// With a database the cookie is only a short cache, so a deletion takes effect everywhere within minutes.
// Without one it is the only record of acceptance.
const maxAge = () => process.env.DATABASE_URL?.trim() ? 5 * 60 : 365 * 24 * 60 * 60;

function sign(subject: string, expires: number) {
  const secret = process.env.AUTH0_SECRET;
  if (!secret) throw new Error('AUTH0_SECRET is not configured.');
  return createHmac('sha256', secret).update(JSON.stringify(['terms', subject, TERMS_VERSION, expires])).digest('hex');
}

export function consentCookie(subject: string) {
  const expires = Math.floor(Date.now() / 1000) + maxAge();
  return {
    name: CONSENT_COOKIE, value: `${expires}.${sign(subject, expires)}`,
    httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/', maxAge: maxAge(),
  };
}

export function validConsentCookie(subject: string, value: string | undefined): boolean {
  const [expires, signature] = (value ?? '').split('.');
  if (!signature || !(Number(expires) > Date.now() / 1000)) return false;
  const expected = Buffer.from(sign(subject, Number(expires)));
  const actual = Buffer.from(signature);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Whether the account accepted the current terms. Fails closed if the database cannot be read. */
export async function hasAcceptedTerms(subject: string, cookie: string | undefined): Promise<boolean> {
  if (validConsentCookie(subject, cookie)) return true;
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return false;
  try {
    const rows = await neon(url).query('SELECT 1 FROM terms_acceptances WHERE user_id=$1::uuid AND terms_version=$2 AND revoked_at IS NULL LIMIT 1', [scopedId('user', subject), TERMS_VERSION]);
    return rows.length > 0;
  } catch (error) {
    console.error('Could not read terms acceptance.', error instanceof Error ? error.message : '');
    return false;
  }
}

/** Durably record acceptance. Throws if a configured database rejects the write. */
export async function recordTermsAcceptance(subject: string, email: string | undefined): Promise<void> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return;
  await neon(url).query('INSERT INTO terms_acceptances(user_id,email,terms_version) VALUES ($1::uuid,left($2,320),$3) ON CONFLICT (user_id,terms_version) WHERE revoked_at IS NULL DO NOTHING', [scopedId('user', subject), email ?? null, TERMS_VERSION]);
}
