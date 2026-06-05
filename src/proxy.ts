import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const prefs = request.cookies.get('user_prefs');
  const { pathname } = request.nextUrl;

  // If user has preferences already, let them proceed
  if (prefs) {
    return NextResponse.next();
  }

  // Define paths that require onboarding
  const requiresOnboarding = ['/', '/leaving-cert', '/junior-cycle'];

  // Only trigger the onboarding if navigating to the index pages
  if (requiresOnboarding.includes(pathname)) {
    // Save where they wanted to go so we can redirect them back after onboarding
    const url = request.nextUrl.clone();
    url.pathname = '/onboarding';
    url.searchParams.set('returnTo', pathname);
    return NextResponse.redirect(url);
  }

  // Bypass logic: if they hit any other URL (e.g., a specific note /leaving-cert/king-lear)
  // and have NO cookie, they are allowed to proceed without onboarding.
  return NextResponse.next();
}

export const config = {
  // We match on standard directory routes where onboarding is required.
  // Using an explicit matcher so middleware doesn't run on _next/static, images, API routes etc.
  matcher: ['/', '/leaving-cert', '/junior-cycle'],
}
