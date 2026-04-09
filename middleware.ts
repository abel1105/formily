import { NextRequest, NextResponse } from 'next/server'
import { ssoMiddleware } from '@/lib/auth/sso'
import { canAccessInternalRoutes } from '@/lib/auth/verify'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/internal')) {
    if (!canAccessInternalRoutes(request)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 })
    }
    return NextResponse.next()
  }

  if (pathname.startsWith('/api/')) {
    return ssoMiddleware(request)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/api/:path*', '/internal/:path*'],
}
