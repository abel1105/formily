import { NextRequest, NextResponse } from 'next/server'

export interface User {
  id: string
  email: string
  name: string
  role: 'dev' | 'user'
}

export interface SSOConfig {
  issuer: string
  clientId: string
  clientSecret: string
  redirectUri: string
}

function getSSOConfig(): SSOConfig {
  return {
    issuer: process.env.SSO_ISSUER || 'https://sso.yourcompany.com',
    clientId: process.env.SSO_CLIENT_ID || '',
    clientSecret: process.env.SSO_CLIENT_SECRET || '',
    redirectUri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`,
  }
}

export async function ssoMiddleware(
  request: NextRequest
): Promise<NextResponse | Response> {
  const token = request.cookies.get('access_token')?.value

  if (!token) {
    const loginUrl = new URL('/api/auth/login', request.url)
    loginUrl.searchParams.set('redirect', request.nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  try {
    const user = await verifySSOToken(token)
    if (!user) {
      const loginUrl = new URL('/api/auth/login', request.url)
      loginUrl.searchParams.set('redirect', request.nextUrl.pathname)
      return NextResponse.redirect(loginUrl)
    }

    const response = NextResponse.next()
    response.cookies.set('current_user', JSON.stringify(user), {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    })

    return response
  } catch {
    const loginUrl = new URL('/api/auth/login', request.url)
    loginUrl.searchParams.set('redirect', request.nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }
}

export async function verifySSOToken(token: string): Promise<User | null> {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const payload = JSON.parse(
      Buffer.from(parts[1], 'base64').toString()
    ) as { sub: string; email: string; name: string; role: string }

    if (!payload.sub) return null

    return {
      id: payload.sub,
      email: payload.email || '',
      name: payload.name || '',
      role: (payload.role === 'dev' ? 'dev' : 'user') as 'dev' | 'user',
    }
  } catch {
    return null
  }
}

export async function getUserFromRequest(
  request: NextRequest
): Promise<User | null> {
  const token = request.cookies.get('access_token')?.value
  if (!token) return null

  return verifySSOToken(token)
}

export { getSSOConfig }
