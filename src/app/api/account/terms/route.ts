// SPDX-License-Identifier: Apache-2.0
// /api/account/terms: records acceptance of the current terms and sets the consent cookie.
import { NextRequest, NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { consentCookie, recordTermsAcceptance } from '@/lib/consent';
import { TERMS_VERSION } from '@/lib/legal';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const session = await auth0.getSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const body = await request.json().catch(() => null) as { accepted?: unknown; version?: unknown } | null;
  if (body?.accepted !== true || body.version !== TERMS_VERSION) {
    return NextResponse.json({ error: 'Reload the page and accept the current terms.' }, { status: 400 });
  }
  try {
    await recordTermsAcceptance(session.user.sub, session.user.email);
  } catch (error) {
    console.error('Could not record terms acceptance.', error instanceof Error ? error.message : '');
    return NextResponse.json({ error: 'Your acceptance could not be saved. Try again later.' }, { status: 503 });
  }
  const response = NextResponse.json({ accepted: true });
  response.cookies.set(consentCookie(session.user.sub));
  return response;
}
