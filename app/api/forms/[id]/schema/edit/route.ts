import { NextRequest, NextResponse } from 'next/server'
import { Form } from '@/lib/models/form'
import { deepMerge } from '@/lib/schema/merge'
import { markSystemFields } from '@/lib/schema/mark'

interface RouteParams {
  params: { id: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const form = await Form.findById(params.id)

    if (!form) {
      return NextResponse.json(
        { error: 'not_found', message: 'Form not found' },
        { status: 404 }
      )
    }

    let role: 'dev' | 'user' = 'user'

    const token = request.cookies.get('access_token')?.value
    if (token) {
      try {
        const parts = token.split('.')
        if (parts.length === 3) {
          const payload = JSON.parse(
            Buffer.from(parts[1], 'base64').toString()
          )
          role = payload.role === 'dev' ? 'dev' : 'user'
        }
      } catch {
        role = 'user'
      }
    }

    const merged = deepMerge(
      form.userSchema as Record<string, unknown>,
      form.systemSchema as Record<string, unknown>,
      'editor'
    )

    const schema = role === 'user'
      ? markSystemFields(
          merged,
          form.systemSchema as Record<string, unknown>
        )
      : merged

    return NextResponse.json({
      schema,
      systemSchema: form.systemSchema,
      version: form.version,
      role,
      updatedBy: form.updatedBy,
      updatedAt: form.updatedAt,
      name: form.name,
    })
  } catch (error) {
    console.error('Error fetching form schema for edit:', error)
    return NextResponse.json(
      { error: 'internal_error', message: 'Failed to fetch form schema' },
      { status: 500 }
    )
  }
}
