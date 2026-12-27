// SPDX-License-Identifier: Apache-2.0
// Runs before every request: requires sign-in, then acceptance of the terms.
import { NextResponse, type NextRequest } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { CONSENT_COOKIE, consentCookie, hasAcceptedTerms, validConsentCookie } from '@/lib/consent';
import { TERMS_REQUIRED_HEADER } from '@/lib/legal';

export async function proxy(request: NextRequest) {
  const authResponse = await auth0.middleware(request);
  const pathname = request.nextUrl.pathname;

  // The SDK mounts login, signup, callback, logout, and profile endpoints here.
  if (pathname.startsWith('/auth/') || pathname === '/login') return authResponse;
  // Legal notices must be readable before signing up.
  if (pathname === '/terms' || pathname === '/privacy') return authResponse;

  const session = await auth0.getSession(request);
  if (session) {
    // Account routes stay open so that anyone can accept, export or delete.
    if (!pathname.startsWith('/api/') || pathname.startsWith('/api/account/')) return authResponse;
    const subject = session.user.sub;
    const cookie = request.cookies.get(CONSENT_COOKIE)?.value;
    if (validConsentCookie(subject, cookie)) return authResponse;
    if (!await hasAcceptedTerms(subject, cookie)) {
      return NextResponse.json({ error: 'Accept the Terms and Conditions to continue.', code: 'terms_required' }, { status: 403, headers: { [TERMS_REQUIRED_HEADER]: '1' } });
    }
    authResponse.cookies.set(consentCookie(subject));
    return authResponse;
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('returnTo', `${pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|sitemap.xml|robots.txt).*)',
  ],
};
