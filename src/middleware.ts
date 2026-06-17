import { NextResponse, type NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isLogin = pathname === '/login';
  const isApi = pathname.startsWith('/api');
  const isAsset = pathname.startsWith('/_next') || pathname.startsWith('/uploads');
  const uid = req.cookies.get('uid')?.value;

  if (!uid && !isLogin && !isApi && !isAsset) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
