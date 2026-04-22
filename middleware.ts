import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/index' || pathname.startsWith('/index/')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/index/, '/bani-index');
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/index', '/index/:path*'],
};
