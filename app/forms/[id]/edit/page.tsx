'use client'

import dynamic from 'next/dynamic'
import { useFormSchema, useSaveFormSchema } from '@/lib/hooks/useFormSchema'

const FormDesigner = dynamic(
  () => import('@/components/FormDesigner'),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          fontSize: 16,
          color: '#666',
        }}
      >
        Loading editor...
      </div>
    ),
  }
)

interface EditPageProps {
  params: { id: string }
}

export default function EditPage({ params }: EditPageProps) {
  const { data, isLoading, isError } = useFormSchema(params.id)
  const { save } = useSaveFormSchema(params.id)

  if (isLoading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          fontSize: 16,
          color: '#666',
        }}
      >
        Loading form schema...
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          fontSize: 16,
          color: '#666',
        }}
      >
        <p>Failed to load form schema.</p>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '8px 16px',
            background: '#1890ff',
            color: '#fff',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
          }}
        >
          Retry
        </button>
      </div>
    )
  }

  const handleSave = async (userSchema: Record<string, unknown>) => {
    const result = await save(userSchema, data.version)

    if (result.conflict) {
      alert(
        `Conflict: ${result.conflict.updatedBy} modified this form at ${result.conflict.updatedAt}. Please reload.`
      )
    } else if (result.success) {
      alert('Saved successfully!')
      window.location.reload()
    } else {
      alert('Failed to save. Please try again.')
    }
  }

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <FormDesigner
        schema={data.schema}
        systemSchema={data.systemSchema}
        version={data.version}
        role={data.role}
        formId={params.id}
        onSave={handleSave}
      />
    </div>
  )
}
