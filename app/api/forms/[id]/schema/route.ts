import { NextRequest, NextResponse } from 'next/server'
import { Form } from '@/lib/models/form'
import { deepMerge } from '@/lib/schema/merge'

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

    const merged = deepMerge(
      form.userSchema as Record<string, unknown>,
      form.systemSchema as Record<string, unknown>,
      'production'
    )

    return NextResponse.json({
      schema: merged,
      version: form.version,
      name: form.name,
    })
  } catch (error) {
    console.error('Error fetching form schema:', error)
    return NextResponse.json(
      { error: 'internal_error', message: 'Failed to fetch form schema' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const body = await request.json()
    const { userSchema, systemSchema, version } = body

    if (typeof version !== 'number') {
      return NextResponse.json(
        { error: 'bad_request', message: 'Version is required' },
        { status: 400 }
      )
    }

    const existingForm = await Form.findById(params.id)
    if (!existingForm) {
      return NextResponse.json(
        { error: 'not_found', message: 'Form not found' },
        { status: 404 }
      )
    }

    const token = request.cookies.get('access_token')?.value
    let role: 'dev' | 'user' = 'user'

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

    const setPayload: Record<string, unknown> = {
      userSchema,
      updatedAt: new Date(),
    }

    if (role === 'dev' && systemSchema !== undefined) {
      setPayload.systemSchema = systemSchema
    }

    const result = await Form.findOneAndUpdate(
      { _id: params.id, version },
      {
        $set: setPayload,
        $inc: { version: 1 },
      },
      { new: true }
    )

    if (!result) {
      const latest = await Form.findById(params.id)
      return NextResponse.json(
        {
          error: 'conflict',
          message: 'Schema was modified by someone else. Please reload.',
          latestVersion: latest?.version ?? null,
          updatedBy: latest?.updatedBy ?? null,
          updatedAt: latest?.updatedAt ?? null,
        },
        { status: 409 }
      )
    }

    return NextResponse.json({
      ok: true,
      version: result.version,
    })
  } catch (error) {
    console.error('Error saving form schema:', error)
    return NextResponse.json(
      { error: 'internal_error', message: 'Failed to save form schema' },
      { status: 500 }
    )
  }
}
