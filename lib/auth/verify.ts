import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest, User } from './sso'

export type { User }

export interface TokenPayload {
  userId: string
  role: 'dev' | 'user'
  formId?: string
  permissions: string[]
}

export function extractRole(request: NextRequest): 'dev' | 'user' | 'internal' {
  const internalToken = request.headers.get('x-service-token')
  if (
    internalToken &&
    internalToken === process.env.INTERNAL_SERVICE_TOKEN
  ) {
    return 'internal'
  }

  return 'user'
}

export async function verifyToken(request: NextRequest): Promise<User | null> {
  return getUserFromRequest(request)
}

export function requireAuth(
  user: User | null,
  requiredRole?: 'dev' | 'user'
): NextResponse | null {
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Authentication required' },
      { status: 401 }
    )
  }

  if (requiredRole && user.role !== requiredRole && user.role !== 'dev') {
    return NextResponse.json(
      { error: 'Forbidden', message: 'Insufficient permissions' },
      { status: 403 }
    )
  }

  return null
}

export function canEditSystemSchema(role: 'dev' | 'user'): boolean {
  return role === 'dev'
}

export function canEditUserSchema(role: 'dev' | 'user'): boolean {
  return true
}

export function canAccessInternalRoutes(request: NextRequest): boolean {
  const token = request.headers.get('x-service-token')
  return token === process.env.INTERNAL_SERVICE_TOKEN
}
