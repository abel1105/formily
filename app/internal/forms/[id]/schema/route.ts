import { NextRequest, NextResponse } from 'next/server'
import { Form } from '@/lib/models/form'
import { deepMerge } from '@/lib/schema/merge'

interface RouteParams {
  params: { id: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const serviceToken = request.headers.get('x-service-token')
    if (serviceToken !== process.env.INTERNAL_SERVICE_TOKEN) {
      return NextResponse.json(
        { error: 'forbidden', message: 'Invalid service token' },
        { status: 403 }
      )
    }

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
    console.error('Error fetching internal form schema:', error)
    return NextResponse.json(
      { error: 'internal_error', message: 'Failed to fetch form schema' },
      { status: 500 }
    )
  }
}
