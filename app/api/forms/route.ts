import { NextRequest, NextResponse } from 'next/server'
import { Form } from '@/lib/models/form'

export async function GET(request: NextRequest) {
  try {
    const forms = await Form.find({}, { name: 1, version: 1, updatedAt: 1, updatedBy: 1 })
      .sort({ updatedAt: -1 })
      .limit(100)

    return NextResponse.json({
      forms: forms.map((form) => ({
        id: form._id,
        name: form.name,
        version: form.version,
        updatedAt: form.updatedAt,
        updatedBy: form.updatedBy,
      })),
    })
  } catch (error) {
    console.error('Error listing forms:', error)
    return NextResponse.json(
      { error: 'internal_error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, systemSchema, userSchema } = body

    if (!name) {
      return NextResponse.json(
        { error: 'bad_request', message: 'Name is required' },
        { status: 400 }
      )
    }

    const form = new Form({
      name,
      systemSchema: systemSchema ?? { type: 'object', properties: {} },
      userSchema: userSchema ?? { type: 'object', properties: {} },
      version: 1,
    })

    await form.save()

    return NextResponse.json({
      id: form._id,
      name: form.name,
      version: form.version,
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating form:', error)
    return NextResponse.json(
      { error: 'internal_error' },
      { status: 500 }
    )
  }
}
