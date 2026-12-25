import { NextResponse, type NextRequest } from 'next/server';
import { auth0 } from '@/lib/auth0';

export async function proxy(request: NextRequest) {
  const authResponse = await auth0.middleware(request);
  const pathname = request.nextUrl.pathname;

  // The SDK mounts login, signup, callback, logout, and profile endpoints here.
  if (pathname.startsWith('/auth/') || pathname === '/login') return authResponse;

  const session = await auth0.getSession(request);
  if (session) return authResponse;

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('returnTo', `${pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
